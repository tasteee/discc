<script module lang="ts">
	// Preserve the order across route changes even though each page
	// gets a fresh random sample.
	let order: CatalogTrackT[] = []
</script>

<script lang="ts">
	import { prepareTracks } from '../data/prepare-tracks'
	import type { CatalogTrackT } from '../data/types'
	import { formatDuration } from '../parts/format-media'
	import { buildTrackShare, openShare } from '../share/share.svelte'
	import { replacePath } from '../routing/router.svelte'
	import { buildTrackPath } from '../routing/routes'
	import { untrack } from 'svelte'
	import { player } from './player'

	type TrackControlsPropsT = {
		track: CatalogTrackT
		moreTracks: CatalogTrackT[]
		// The player has moved on and the page is about to follow, so
		// these already drive the new track.
		isFollowing: boolean
	}

	const props: TrackControlsPropsT = $props()
	const track = $derived(props.track)
	const current = $derived(props.isFollowing || $player.track?.id === track.id)
	const active = $derived($player.isPlaying || $player.isLoading)
	const pending = $derived(current && $player.isLoading)
	const duration = $derived((current && !props.isFollowing ? $player.duration : track.duration) || 0)
	// Where to start a track that isn't playing yet.
	let picked = $state({ trackId: '', seconds: 0 })
	const startAt = $derived(picked.trackId === track.id ? picked.seconds : 0)
	const elapsed = $derived(current ? $player.currentTime : startAt)
	const progress = $derived(duration ? Math.min(1, elapsed / duration) : 0)
	const buffered = $derived(current && duration ? Math.min(1, $player.buffered / duration) : 0)
	const action = $derived(current && active ? 'Pause' : 'Play')

	const seek = (seconds: number) => {
		if (current) player.seek(seconds)
		else picked = { trackId: track.id, seconds }
	}

	const toggle = () => {
		if (current) return player.toggle()
		const seconds = startAt
		// Keeps the list going when this track is already in it.
		player.playTrack(track, player.getState().queue)
		if (seconds) player.seek(seconds)
		picked = { trackId: '', seconds: 0 }
	}

	const songs = $derived.by(() => {
		const others = props.moreTracks.filter(item => item.src)
		if (!order.some(item => item.id === track.id)) return [track, ...others]
		const list = order.map(item => item.id === track.id ? track : item)
		return [...list, ...others.filter(item => !list.some(song => song.id === item.id))]
	})
	// A list playing from anywhere else keeps its own order. A track
	// playing alone skips through the artist's other songs.
	const isInList = $derived(current && $player.queue.length > 1)
	const activeId = $derived(props.isFollowing ? $player.track?.id : track.id)
	const index = $derived(isInList ? $player.index : songs.findIndex(item => item.id === activeId))
	const list = $derived(isInList ? $player.queue : songs)
	const isWrapping = $derived(isInList && $player.repeat === 'all')
	const following = $derived(list[index + 1] ?? (isWrapping ? list[0] : undefined))
	const preceding = $derived(index > 0 ? list[index - 1] : undefined)
	const previous = $derived(preceding !== undefined && elapsed <= 3)

	$effect(() => {
		if (current) prepareTracks([following, preceding])
	})

	const skip = (offset: number) => {
		const song = songs[index + offset]
		if (!song) return
		// The page follows the player, so Back still leaves the track page.
		order = songs.filter(item => item.visibility === 'public')
		if (!player.checkIsCurrent(song.id)) player.playTrack(song)
		else player.play()
		replacePath(buildTrackPath(song.artistSlug, song.slug))
	}

	const next = () => (isInList ? player.next() : skip(1))

	const back = () => {
		if (isInList) return player.previous()
		if (previous) return skip(-1)
		picked = { trackId: '', seconds: 0 }
		if (current) player.restartTrack()
		else player.playTrack(track, player.getState().queue)
	}

	// The bar runs back to the start on a new track. The rest of the
	// time it tracks the music frame by frame, with no easing.
	const rewindMs = 500
	const playingId = $derived(current ? $player.track?.id : track.id)
	let lastPlayingId = untrack(() => playingId)
	let isRewinding = $state(false)

	$effect.pre(() => {
		if (playingId === lastPlayingId) return
		lastPlayingId = playingId
		isRewinding = true
		const timer = setTimeout(() => (isRewinding = false), rewindMs)
		return () => clearTimeout(timer)
	})

	const step = (event: KeyboardEvent) => {
		if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
		event.preventDefault()
		const delta = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : -1
		seek(Math.max(0, Math.min(duration, elapsed + delta)))
	}
</script>

<div class={['timeline', { rewinding: isRewinding }]} data-move>
	<div class="rail">
		<span style:scale={`${buffered} 1`}></span>
		<span class="progress" style:scale={`${progress} 1`}></span>
		<i style:left={`${progress * 100}%`}></i>
		<input
			type="range"
			aria-label="Playback position"
			aria-valuetext={`${formatDuration(elapsed)} of ${formatDuration(duration)}`}
			min="0"
			max={duration}
			step="any"
			disabled={!duration || !track.src}
			value={elapsed}
			oninput={(event) => seek(event.currentTarget.valueAsNumber)}
			onkeydown={step}
		/>
	</div>
	<div class="times"><span>{formatDuration(elapsed)}</span><span data-swap={track.id}>{formatDuration(duration)}</span></div>
</div>

{#snippet skipIcon()}
	<svg viewBox="0 0 28 28" aria-hidden="true">
		<path d="M4.5 5.4c0-1.4 1.5-2.3 2.7-1.5l12.1 8.6a1.8 1.8 0 0 1 0 3L7.2 24c-1.2.9-2.7 0-2.7-1.4Z"/>
		<rect x="20" y="3.8" width="3.8" height="20.4" rx="1.7"/>
	</svg>
{/snippet}

<div class="controls">
	<button class="skip back" aria-label={previous ? 'Previous track' : 'Restart track'} disabled={!track.src} onclick={back} data-move>
		{@render skipIcon()}
	</button>
	<button class={['play', { pending }]} aria-label={action} disabled={!track.src} onclick={toggle} data-move>
		<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor" stroke="none">
			{#if action === 'Pause'}
				<rect x="6" y="4" width="7" height="24" rx="2" />
				<rect x="19" y="4" width="7" height="24" rx="2" />
			{:else}
				<path d="M7 5.6c0-2 2.2-3.2 3.9-2.2l17 10.4a2.56 2.56 0 0 1 0 4.4l-17 10.4A2.56 2.56 0 0 1 7 26.4Z" />
			{/if}
		</svg>
	</button>
	<button class="skip" aria-label="Next track" disabled={!following} onclick={next} data-move>
		{@render skipIcon()}
	</button>
	{#if track.visibility !== 'private'}
		<button class="share" aria-label="Share" onclick={() => openShare(buildTrackShare(track))} data-move>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M12 15V2.8M7.5 7.3 12 2.8l4.5 4.5M5 11H3.5v7.5A2.5 2.5 0 0 0 6 21h12a2.5 2.5 0 0 0 2.5-2.5V11H19" />
			</svg>
			Share
		</button>
	{/if}
</div>
<div class="status" role="status">
	{#if current && (pending || $player.error)}
		{#if pending}<span class="loading">Loading…</span>{:else}{$player.error}{/if}
	{:else if !track.src}
		{import.meta.env.VITE_CATALOG === 'demo' ? 'Audio unavailable in this preview' : 'Audio unavailable'}
	{:else if $player.isMuted || !$player.volume}
		<button onclick={() => player.setVolume($player.volume || 0.5)}>Unmute</button>
	{/if}
</div>

<style>
	.timeline {
		margin-top: clamp(1rem, 4dvh, 3rem);
		padding-top: 1.25rem;
	}

	.rail {
		position: relative;
		height: 4px;
		background: #ffffff45;
		border-radius: 1rem;
	}

	.rail span {
		position: absolute;
		inset: 0;
		background: #ffffff48;
		border-radius: inherit;
		transform-origin: left;
	}

	.rail .progress { background: white; }

	i {
		position: absolute;
		top: 50%;
		width: 13px;
		height: 13px;
		translate: -50% -50%;
		background: white;
		border-radius: 50%;
		box-shadow: 0 1px 5px #0003;
		transition: scale 150ms;
	}

	.rewinding .rail span { transition: scale 450ms cubic-bezier(0.3, 0, 0.1, 1); }
	.rewinding i { transition: scale 150ms, left 450ms cubic-bezier(0.3, 0, 0.1, 1); }

	input {
		position: absolute;
		inset: 50% -7px auto;
		translate: 0 -50%;
		width: calc(100% + 14px);
		height: 44px;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}

	input:disabled { cursor: default; }
	.rail:focus-within i, .rail:has(input:enabled:hover) i { scale: 1.25; }

	.times, .controls {
		display: flex;
		align-items: center;
	}

	.times {
		justify-content: space-between;
		margin-top: 0.75rem;
		font-size: 0.875rem;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		color: #ffffffe0;
	}

	.controls {
		margin-top: clamp(1rem, 3.25dvh, 2.25rem);
		gap: 1rem;
	}

	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: inherit;
		font: inherit;
		border: 1px solid #ffffff55;
		border-radius: 5rem;
		height: 3rem;
		padding: 0;
		background: #ffffff09;
		cursor: pointer;
		transition: background 150ms, transform 150ms;
	}

	button:disabled { cursor: default; }

	button:focus-visible, .rail:has(input:focus-visible) {
		outline: 2px solid white;
		outline-offset: 6px;
	}

	svg {
		width: 1.375rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.9;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.play {
		position: relative;
		width: 4.75rem;
		height: 4.75rem;
		border: 0;
		background: white;
		color: #101014;
		box-shadow: 0 4px 18px #0002;
	}

	.play svg {
		width: 2rem;
		fill: currentColor;
		stroke: none;
	}

	.pending::after {
		content: '';
		position: absolute;
		inset: -6px;
		border-radius: 50%;
		border: 2px solid #fff4;
		border-top-color: white;
		animation: spin 1s linear infinite, appear 200ms 350ms both;
	}

	/* Most tracks start at once. Only a real wait says so. */
	.loading { animation: appear 200ms 350ms both; }

	@keyframes appear {
		from { opacity: 0; }
	}

	@keyframes spin {
		to { transform: rotate(1turn); }
	}

	.skip { background: none; border: none; width: 44px; flex: none; }
	.skip svg { width: 27px; fill: currentColor; stroke: none; }
	.skip:disabled { opacity: .35; }
	.back { margin-left: -9px; }
	.back svg { transform: scaleX(-1); }

	.share {
		margin-left: auto;
		gap: 0.6rem;
		font-weight: 500;
		padding-inline: 1.25rem;
	}

	.share svg { width: 1.2rem; }

	.status {
		position: absolute;
		margin-top: 0.9rem;
		font-size: 0.9rem;
		max-width: 100%;
	}

	.status button {
		display: block;
		max-width: 100%;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		height: auto;
		background: none;
		text-decoration: underline;
		border: 0;
	}

	@media (hover: hover) {
		button:enabled:hover { transform: translateY(-2px); }
		.share:hover { background: #fff2; }
	}

	@media (max-width: 47.99rem), (max-height: 34rem) {
		.timeline { margin-top: 0.65rem; }
		.controls { margin-top: 1rem; gap: 0.75rem; }
		.play { width: 4rem; height: 4rem; }
		.play svg { width: 1.75rem; }
		.share { padding-inline: 1rem; }
	}

	@media (max-width: 62rem) and (orientation: portrait) {
		.controls { justify-content: center; gap: 26px; margin-top: 24px; }
		.back { margin-left: 0; }
		.play { width: 72px; height: 72px; }
		.timeline { margin-top: 16px; }
		.share {
			position: absolute;
			right: 0;
			top: var(--share-top);
			width: 44px;
			height: 44px;
			padding: 0;
			gap: 0;
			font-size: 0;
		}
		.share svg { width: 21px; }
		@media (max-height: 740px) {
			.timeline { margin-top: 6px; }
			.controls { margin-top: 12px; }
			.play { width: 64px; height: 64px; }
		}
	}
	@media (orientation: landscape) and (max-width: 62rem) {
		.controls { gap: 6px; }
		.share { padding: 0; width: 44px; font-size: 0; gap: 0; }
		.play { width: 64px; height: 64px; }
	}

	@media (prefers-reduced-motion: reduce) {
		button, i, .rewinding i, .rewinding .rail span { transition: none; }
		.pending::after { animation: appear 1ms 350ms both; }
	}
</style>
