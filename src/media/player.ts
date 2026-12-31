import type { VisibilityT } from '../data/types'

// One audio element for the whole app. Every player
// component reads from it and talks to it, so the bar,
// the big view, and every track row always agree.

export type TrackT = {
	id: string
	src: string
	title: string
	artist: string
	artwork?: string
	duration?: number
	href?: string
	visibility?: VisibilityT
}

export type RepeatModeT = 'off' | 'all' | 'one'

export type PlayerStateT = {
	track: TrackT | undefined
	queue: TrackT[]
	index: number
	isPlaying: boolean
	isLoading: boolean
	currentTime: number
	duration: number
	buffered: number
	volume: number
	isMuted: boolean
	repeat: RepeatModeT
	error: string
}

export type PlayerListenerT = (state: PlayerStateT) => void

const restartThresholdSeconds = 3
const retryDelayMs = 3000
const stallMs = 4000
const loadingLimitMs = 20000

// A failed initial HTTP request can look exactly like an unsupported
// file (code 4). Probe one byte of our range-enabled stream only then.
const checkSource = async (src: string, signal: AbortSignal) => {
	try {
		const response = await fetch(src, { headers: { Range: 'bytes=0-0' }, cache: 'no-store', signal })
		void response.body?.cancel()
		if (response.ok) return 'reachable'
		const status = response.status
		if (status === 408 || status === 429 || status >= 500) return 'temporary'
		return 'unavailable'
	} catch {
		return 'temporary'
	}
}

const initialState: PlayerStateT = {
	track: undefined,
	queue: [],
	index: -1,
	isPlaying: false,
	isLoading: false,
	currentTime: 0,
	duration: 0,
	buffered: 0,
	volume: 1,
	isMuted: false,
	repeat: 'off',
	error: ''
}

// ---------- reading the element ----------

const getBufferedEnd = (audio: HTMLAudioElement): number => {
	const ranges = audio.buffered
	const hasRanges = ranges.length > 0
	if (!hasRanges) return 0
	return ranges.end(ranges.length - 1)
}

const getUsableDuration = (audio: HTMLAudioElement, track: TrackT | undefined): number => {
	const isKnown = Number.isFinite(audio.duration) && audio.duration > 0
	if (isKnown) return audio.duration
	return track?.duration ?? 0
}

// ---------- the player ----------

const createPlayer = () => {
	let state: PlayerStateT = { ...initialState }
	let audio: HTMLAudioElement | undefined
	let frameId = 0
	const listeners = new Set<PlayerListenerT>()

	const emit = () => {
		for (const listener of listeners) listener(state)
	}

	const setState = (changes: Partial<PlayerStateT>) => {
		state = { ...state, ...changes }
		emit()
	}

	const readTimes = (element: HTMLAudioElement) => {
		setState({
			currentTime: element.currentTime,
			duration: getUsableDuration(element, state.track),
			buffered: getBufferedEnd(element)
		})
	}

	// timeupdate fires about four times a second, which
	// looks jumpy on a seek bar. While playing, time is
	// read every frame instead.
	const tick = () => {
		if (!audio) return
		readTimes(audio)
		frameId = requestAnimationFrame(tick)
	}

	const startTicking = () => {
		cancelAnimationFrame(frameId)
		frameId = requestAnimationFrame(tick)
	}

	const stopTicking = () => cancelAnimationFrame(frameId)

	// One deadline per uninterrupted wait, including all its retries.
	// Invalidate outstanding play promises and probes on a new intent.
	let attempt = 0
	let retryTimer: ReturnType<typeof setTimeout> | undefined
	let deadline: ReturnType<typeof setTimeout> | undefined
	let probe: AbortController | undefined
	let needsReload = false
	let retriedReachableSource = false

	const clearWait = () => {
		clearTimeout(retryTimer)
		clearTimeout(deadline)
		deadline = undefined
		probe?.abort()
		probe = undefined
		retriedReachableSource = false
	}

	const pause = () => {
		attempt++
		clearWait()
		stopTicking()
		audio?.pause()
		setState({ isPlaying: false, isLoading: false })
	}

	const fail = (error: string) => {
		needsReload = true
		pause()
		setState({ error })
	}

	const watchForStall = () => {
		clearTimeout(retryTimer)
		retryTimer = setTimeout(reload, stallMs)
	}

	const waitForPlayback = () => {
		if (deadline !== undefined) return
		stopTicking()
		setState({ isPlaying: false, isLoading: true, error: '' })
		deadline = setTimeout(() => fail('Load timed out. Try again.'), loadingLimitMs)
		// This also covers a play() that never settles, or a mid-song
		// "waiting" event without a subsequent error or playing event.
		watchForStall()
	}

	const handleFailure = async (reason?: unknown) => {
		if (!audio || !state.track || needsReload || !(state.isLoading || state.isPlaying)) return
		const code = audio.error?.code
		const name = reason instanceof Error ? reason.name : ''
		// One failure can fire both an error event and a play rejection.
		const failedAttempt = ++attempt
		needsReload = true
		if (code === 1 || (!code && name === 'AbortError')) return pause()
		console.warn('discc: playback failed', { trackId: state.track.id, code, name })
		if (name === 'NotAllowedError') return fail('Playback blocked. Press play.')
		if (code === 3) return fail('Couldn’t decode this audio file.')
		waitForPlayback()
		clearTimeout(retryTimer)
		// A slow probe must not delay the next attempt.
		retryTimer = setTimeout(reload, retryDelayMs)
		if (code === 4 || name === 'NotSupportedError') {
			probe = new AbortController()
			const result = await checkSource(state.track.src, probe.signal)
			if (attempt !== failedAttempt) return
			if (result === 'unavailable') return fail('This track is unavailable.')
			// The server may have recovered between play and the probe.
			if (result === 'reachable' && retriedReachableSource) return fail('Unsupported audio file.')
			retriedReachableSource = result === 'reachable'
		}
	}

	const reload = () => {
		if (!audio || !state.track) return
		attempt++
		probe?.abort()
		probe = undefined
		needsReload = false
		audio.src = state.track.src
		audio.load()
		if (state.currentTime > 0) audio.currentTime = state.currentTime
		setState({ buffered: 0 })
		watchForStall()
		return requestPlay(audio)
	}

	const requestPlay = async (element: HTMLAudioElement) => {
		const id = ++attempt
		try {
			await element.play()
		} catch (error) {
			if (id === attempt) await handleFailure(error)
		}
	}

	const handleEnded = () => {
		clearWait()
		stopTicking()
		const isRepeatOne = state.repeat === 'one'
		if (isRepeatOne) return restartTrack()
		const isLast = state.index >= state.queue.length - 1
		const shouldWrap = isLast && state.repeat === 'all'
		if (shouldWrap) return playAt(0)
		if (isLast) return setState({ isPlaying: false, isLoading: false, currentTime: state.duration })
		playAt(state.index + 1)
	}

	// The element is made on first use, so importing
	// the package on a server or in a test is safe.
	const getAudio = (): HTMLAudioElement => {
		if (audio) return audio
		const element = new Audio()
		element.preload = 'metadata'
		element.addEventListener('playing', () => {
			if (element.paused || needsReload || !state.track) return
			clearWait()
			setState({ isPlaying: true, isLoading: false, error: '' })
			startTicking()
		})
		element.addEventListener('pause', () => {
			if (element.paused && !element.error && !needsReload && (state.isPlaying || state.isLoading)) pause()
		})
		element.addEventListener('waiting', () => {
			if (!element.paused && state.isPlaying) waitForPlayback()
		})
		element.addEventListener('loadedmetadata', () => readTimes(element))
		element.addEventListener('progress', () => {
			const buffered = getBufferedEnd(element)
			// Give slow connections time while bytes are still arriving.
			if (state.isLoading && !needsReload && buffered > state.buffered) watchForStall()
			setState({ buffered })
		})
		element.addEventListener('seeked', () => readTimes(element))
		element.addEventListener('volumechange', () => setState({ volume: element.volume, isMuted: element.muted }))
		element.addEventListener('ended', handleEnded)
		element.addEventListener('error', () => {
			if (element.error) void handleFailure()
		})
		audio = element
		return element
	}

	// ---------- media session ----------

	const updateMediaSession = () => {
		const hasMediaSession = 'mediaSession' in navigator
		const track = state.track
		const canDescribe = hasMediaSession && track !== undefined
		if (!canDescribe) return
		const artwork = track.artwork ? [{ src: track.artwork, sizes: '512x512' }] : []
		navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: track.artist, artwork })
	}

	const registerMediaActions = () => {
		const hasMediaSession = 'mediaSession' in navigator
		if (!hasMediaSession) return
		const session = navigator.mediaSession
		session.setActionHandler('play', () => play())
		session.setActionHandler('pause', () => pause())
		session.setActionHandler('previoustrack', () => previous())
		session.setActionHandler('nexttrack', () => next())

		session.setActionHandler('seekto', (details) => {
			const hasTime = details.seekTime !== undefined
			if (hasTime) seek(details.seekTime as number)
		})
	}

	// ---------- actions ----------

	const playAt = (index: number) => {
		const track = state.queue[index]
		if (!track) return
		clearWait()
		needsReload = true
		setState({ track, index, currentTime: 0, buffered: 0, duration: track.duration ?? 0, isPlaying: false, isLoading: false, error: '' })
		updateMediaSession()
		if (!track.src) {
			fail('Audio unavailable.')
			audio?.removeAttribute('src')
			audio?.load()
			return
		}
		play()
	}

	const play = () => {
		if (!state.track?.src || state.isPlaying || state.isLoading) return
		const element = getAudio()
		waitForPlayback()
		if (needsReload || element.error) return reload()
		return requestPlay(element)
	}

	// Ends listening altogether: the track unloads and the
	// queue clears, so every player view goes empty.
	const stop = () => {
		pause()
		const element = audio
		if (element) {
			element.removeAttribute('src')
			element.load()
		}

		setState({ ...initialState, volume: state.volume, isMuted: state.isMuted, repeat: state.repeat })
		const hasMediaSession = 'mediaSession' in navigator
		if (hasMediaSession) navigator.mediaSession.metadata = null
	}

	const toggle = () => {
		if (state.isPlaying || state.isLoading) return pause()
		play()
	}

	const restartTrack = () => {
		if (state.isLoading || audio?.ended) pause()
		seek(0)
		play()
	}

	// Back restarts the track first, like every player.
	// A second press goes to the one before.
	const previous = () => {
		const isPastStart = state.currentTime > restartThresholdSeconds
		const isFirst = state.index <= 0
		const shouldRestart = isPastStart || isFirst
		if (shouldRestart) return restartTrack()
		playAt(state.index - 1)
	}

	const skipPrevious = () => {
		if (state.index > 0) return playAt(state.index - 1)
		if (state.repeat === 'all' && state.queue.length > 1) playAt(state.queue.length - 1)
	}

	const next = () => {
		const isLast = state.index >= state.queue.length - 1
		const shouldWrap = isLast && state.repeat === 'all'
		if (shouldWrap) return playAt(0)
		if (isLast) return
		playAt(state.index + 1)
	}

	const seek = (seconds: number) => {
		const element = getAudio()
		const duration = getUsableDuration(element, state.track)
		const hasDuration = duration > 0
		const upperBound = hasDuration ? duration : seconds
		const clampedSeconds = Math.max(0, Math.min(upperBound, seconds))
		if (!needsReload && !element.error) element.currentTime = clampedSeconds
		setState({ currentTime: clampedSeconds })
	}

	// Plays a list from one of its tracks. Playing the
	// track that is already loaded just toggles it.
	const playQueue = (queue: TrackT[], startIndex: number) => {
		const startTrack = queue[startIndex]
		if (!startTrack) return
		if (state.track?.id === startTrack.id && state.track.src === startTrack.src) {
			setState({ queue, index: startIndex })
			return toggle()
		}
		state = { ...state, queue }
		playAt(startIndex)
	}

	const playTrack = (track: TrackT, queue?: TrackT[]) => {
		const fullQueue = queue ?? [track]
		const foundIndex = fullQueue.findIndex((entry) => entry.id === track.id)
		const isInQueue = foundIndex >= 0
		const startIndex = isInQueue ? foundIndex : 0
		const usableQueue = isInQueue ? fullQueue : [track]
		playQueue(usableQueue, startIndex)
	}

	const setVolume = (volume: number) => {
		const element = getAudio()
		element.volume = Math.max(0, Math.min(1, volume))
		const isAudible = volume > 0
		if (isAudible) element.muted = false
	}

	const toggleMuted = () => {
		const element = getAudio()
		element.muted = !element.muted
	}

	const setRepeat = (repeat: RepeatModeT) => setState({ repeat })

	const cycleRepeat = () => {
		const order: RepeatModeT[] = ['off', 'all', 'one']
		const nextIndex = (order.indexOf(state.repeat) + 1) % order.length
		setRepeat(order[nextIndex])
	}

	// Swaps the list without stopping the current track,
	// as when a playlist is reordered while it plays.
	const setQueue = (queue: TrackT[]) => {
		const currentId = state.track?.id
		const nextIndex = queue.findIndex((entry) => entry.id === currentId)
		setState({ queue, index: nextIndex })
	}

	const subscribe = (listener: PlayerListenerT): (() => void) => {
		listeners.add(listener)
		listener(state)
		return () => listeners.delete(listener)
	}

	const getState = (): PlayerStateT => state

	const checkIsCurrent = (trackId: string): boolean => state.track?.id === trackId

	const isBrowser = typeof window !== 'undefined'
	if (isBrowser) registerMediaActions()

	return {
		getState,
		subscribe,
		checkIsCurrent,
		playTrack,
		playQueue,
		setQueue,
		play,
		pause,
		stop,
		toggle,
		restartTrack,
		next,
		previous,
		skipPrevious,
		seek,
		setVolume,
		toggleMuted,
		setRepeat,
		cycleRepeat
	}
}

export type PlayerT = ReturnType<typeof createPlayer>

export const player = createPlayer()
