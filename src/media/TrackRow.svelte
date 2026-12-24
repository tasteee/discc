<script lang="ts">
	import { buildPageHref } from '../routing/page-href'
	import type { Snippet } from 'svelte'
	import { formatDuration } from '../parts/format-media'
	import Icon from '../parts/Icon.svelte'
	import { player } from './player'
	import type { TrackT } from './player'

	let {
		track,
		queue,
		children
	}: { track: TrackT; queue: TrackT[]; children?: Snippet } = $props()

	const isCurrent = $derived($player.track?.id === track.id)
	const isPlaying = $derived(isCurrent && $player.isPlaying)
	const label = $derived(track.src ? `${isPlaying ? 'Pause' : 'Play'} ${track.title}` : `${track.title} (no preview audio)`)
</script>

<div class={["track-row", { isCurrent }]}>
	<button class="track-art" type="button" aria-label={label} disabled={!track.src} onclick={() => player.playTrack(track, queue)}>
		{#if track.artwork}
			<z-image src={track.artwork} alt="" radius="sm"></z-image>
		{/if}
		<span class="track-art-icon">
			<Icon name={isPlaying ? 'pause' : track.src ? 'play' : 'music-notes'} size="sm" />
		</span>
	</button>
	<div class="track-info">
		{#if track.href}
			<a class="media-title" href={buildPageHref(track.href)}>{track.title}</a>
		{:else}
			<span class="media-title">{track.title}</span>
		{/if}
		<span class="media-artist">{track.artist}</span>
	</div>
	{#if track.duration}
		<span class="numeric muted track-duration">{formatDuration(track.duration)}</span>
	{/if}
	{@render children?.()}
</div>

<style>
	.track-row {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-width: 0;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-md);
	}

	.track-row:hover,
	.track-row.isCurrent {
		background: var(--surface-subtle);
	}

	.track-art {
		position: relative;
		width: var(--track-row-art);
		height: var(--track-row-art);
		padding: 0;
		border: 0;
		border-radius: var(--radius-sm);
		background: var(--surface-strong);
		color: var(--text-strong);
		flex: none;
		cursor: pointer;
	}

	.track-art:disabled {
		cursor: default;
	}

	.track-art-icon {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		border-radius: inherit;
	}

	.track-art:has(z-image) .track-art-icon {
		opacity: 0;
		background: rgb(0 0 0 / 48%);
		color: white;
	}

	.track-art:hover:not(:disabled) .track-art-icon,
	.track-art:focus-visible .track-art-icon,
	.isCurrent .track-art-icon {
		opacity: 1;
	}

	.track-info {
		display: grid;
		flex: 1;
		min-width: 0;
	}

	.track-duration {
		flex: none;
	}

	@media (pointer: coarse) {
		.track-art:not(:disabled) .track-art-icon {
			opacity: 1;
		}
	}
</style>
