import assert from 'node:assert/strict'
import { beforeEach, afterEach, test } from 'node:test'
import { player } from '../src/media/player.ts'

const track = { id: 'a', src: '/media/a', title: 'A', artist: 'Artist', duration: 90 }
const other = { ...track, id: 'b', src: '/media/b' }
let audio

class FakeAudio extends EventTarget {
	plays = 0
	paused = true
	buffered = { length: 0 }
	load() {
		this.error = null
		this.currentTime = 0
	}
	play() {
		this.paused = false
		this.plays++
		return Promise.resolve()
	}
	pause() { this.paused = true }
	removeAttribute() {}
	fail(code) {
		this.error = { code }
		this.dispatchEvent(new Event('error'))
	}
}

globalThis.Audio = class extends FakeAudio {
	constructor() {
		super()
		audio = this
	}
}
globalThis.cancelAnimationFrame = () => {}
globalThis.requestAnimationFrame = () => 1

beforeEach((t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] })
	t.mock.method(console, 'warn', () => {})
	if (audio) audio.plays = 0
	player.playTrack(track)
})
afterEach(() => player.stop())

test('skipping backward moves to the previous track even after playback has progressed', () => {
	player.playQueue([track, other], 1)
	player.seek(30)
	player.skipPrevious()
	assert.equal(player.getState().track.id, track.id)
	assert.equal(player.getState().currentTime, 0)
})

test('a missing source selects the row without loading an empty URL', () => {
	player.playTrack({ ...other, src: '' })
	player.toggle()
	assert.equal(player.getState().track.id, other.id)
	assert.match(player.getState().error, /unavailable/)
	assert.equal(audio.paused, true)
	assert.equal(audio.plays, 1)
	player.playTrack(other)
	assert.equal(audio.src, other.src)
	assert.equal(audio.plays, 2)
	assert.equal(player.getState().error, '')
})

test('one retry per network failure, resuming at the same position', (t) => {
	audio.dispatchEvent(new Event('playing'))
	player.seek(32)
	audio.fail(2)
	audio.fail(2)
	assert.equal(player.getState().isLoading, true)
	assert.equal(player.getState().error, '')
	t.mock.timers.tick(2999)
	assert.equal(audio.plays, 1)
	t.mock.timers.tick(1)
	assert.equal(audio.plays, 2)
	assert.equal(audio.currentTime, 32)
	audio.dispatchEvent(new Event('playing'))
	t.mock.timers.tick(30000)
	assert.equal(audio.plays, 2)
	assert.equal(player.getState().isPlaying, true)
	assert.equal(player.getState().error, '')
})

test('silent stalls time out, then a manual play gets a fresh window', (t) => {
	audio.dispatchEvent(new Event('playing'))
	audio.dispatchEvent(new Event('waiting'))
	for (let i = 0; i < 5; i++) t.mock.timers.tick(4000)
	assert.equal(audio.plays, 5)
	assert.match(player.getState().error, /timed out/)
	assert.equal(audio.paused, true)
	t.mock.timers.tick(60000)
	assert.equal(audio.plays, 5)
	player.toggle()
	assert.equal(audio.plays, 6)
	assert.equal(player.getState().error, '')
})

for (const action of ['pause', 'toggle', 'stop']) {
	test(action + ' cancels a scheduled retry', (t) => {
		audio.fail(2)
		player[action]()
		t.mock.timers.tick(30000)
		assert.equal(audio.plays, 1)
		assert.equal(player.getState().isLoading, false)
		assert.equal(player.getState().error, '')
	})
}

test('switching tracks invalidates an outstanding source check', async (t) => {
	let respond
	t.mock.method(globalThis, 'fetch', () => new Promise(resolve => { respond = resolve }))
	audio.fail(4)
	player.playTrack(other)
	audio.dispatchEvent(new Event('playing'))
	respond(new Response(null, { status: 404 }))
	await new Promise(setImmediate)
	t.mock.timers.tick(30000)
	assert.equal(audio.plays, 2)
	assert.equal(audio.src, other.src)
	assert.equal(player.getState().error, '')
})

test('a missing file stops immediately, a server outage retries', async (t) => {
	const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }))
	audio.fail(4)
	await new Promise(setImmediate)
	t.mock.timers.tick(3000)
	assert.equal(audio.plays, 2)
	fetch.mock.mockImplementation(async () => new Response(null, { status: 404 }))
	audio.fail(4)
	await new Promise(setImmediate)
	t.mock.timers.tick(30000)
	assert.equal(audio.plays, 2)
	assert.match(player.getState().error, /unavailable/)
})

test('decode errors and blocked play requests do not retry', async (t) => {
	audio.fail(3)
	t.mock.timers.tick(30000)
	assert.match(player.getState().error, /decode/)
	assert.equal(audio.plays, 1)
	t.mock.method(audio, 'play', async () => { throw new DOMException('', 'NotAllowedError') })
	await player.play()
	await new Promise(setImmediate)
	t.mock.timers.tick(30000)
	assert.equal(audio.play.mock.callCount(), 1)
	assert.match(player.getState().error, /blocked/)
})

test('a stale play rejection cannot interrupt the next track', async (t) => {
	let reject
	t.mock.method(audio, 'play', () => new Promise((_, fail) => { reject = fail }), { times: 1 })
	player.playTrack(other)
	player.playTrack(track)
	audio.dispatchEvent(new Event('playing'))
	reject(new DOMException('', 'NotAllowedError'))
	await new Promise(setImmediate)
	assert.equal(player.getState().isPlaying, true)
	assert.equal(player.getState().error, '')
})

test('a source check cannot hold up a retry or override its success', async (t) => {
	let respond
	t.mock.method(globalThis, 'fetch', () => new Promise(resolve => { respond = resolve }))
	audio.fail(4)
	t.mock.timers.tick(3000)
	assert.equal(audio.plays, 2)
	audio.dispatchEvent(new Event('playing'))
	respond(new Response(null, { status: 404 }))
	await new Promise(setImmediate)
	assert.equal(player.getState().isPlaying, true)
	assert.equal(player.getState().error, '')
})

test('a reachable but unplayable source gets only one retry', async (t) => {
	t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 206 }))
	for (let i = 0; i < 2; i++) {
		audio.fail(4)
		await new Promise(setImmediate)
		t.mock.timers.tick(3000)
	}
	assert.equal(audio.plays, 2)
	assert.match(player.getState().error, /Unsupported/)
})

test('ongoing buffering defers a reload without extending the deadline', (t) => {
	const ranges = audio.buffered
	for (let i = 1; i <= 6; i++) {
		t.mock.timers.tick(3000)
		audio.buffered = { length: 1, end: () => i }
		audio.dispatchEvent(new Event('progress'))
	}
	audio.buffered = ranges
	assert.equal(audio.plays, 1)
	assert.equal(player.getState().isLoading, true)
	t.mock.timers.tick(2000)
	assert.match(player.getState().error, /timed out/)
})

test('aborts are silent and do not trigger playback', (t) => {
	audio.fail(1)
	t.mock.timers.tick(30000)
	assert.equal(audio.plays, 1)
	assert.equal(player.getState().isLoading, false)
	assert.equal(player.getState().error, '')
})
