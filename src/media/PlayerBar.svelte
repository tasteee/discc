<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import Scrubber from './Scrubber.svelte'
	import { player } from './player'

	let { onExpand }: { onExpand: () => void } = $props()
	const track = $derived($player.track)
	const playLabel = $derived($player.isPlaying ? 'Pause' : 'Play')
	const repeat = $derived($player.repeat)
	const hasNext = $derived($player.index < $player.queue.length - 1 || repeat === 'all')
	let swipe: { id: number; start: number } | undefined
	let offset = $state(0)

	const handleSwipeStart = (event: PointerEvent) => {
		if (event.pointerType !== 'touch' || event.target instanceof HTMLInputElement) return
		swipe = { id: event.pointerId, start: event.clientY }
	}

	const handleSwipeMove = (event: PointerEvent) => {
		if (swipe?.id !== event.pointerId) return
		const distance = event.clientY - swipe.start
		if (distance > 6) {
			(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
			offset = distance
		}
	}

	const handleSwipeEnd = (event: PointerEvent) => {
		if (swipe?.id !== event.pointerId) return
		swipe = undefined
		if (event.type === 'pointerup' && offset >= 48) player.stop()
		offset = 0
	}
</script>

{#if track}
	<section
		class="player-bar"
		aria-label="Player"
		style:transform={offset ? `translateY(${offset}px)` : undefined}
		onpointerdown={handleSwipeStart}
		onpointermove={handleSwipeMove}
		onpointerup={handleSwipeEnd}
		onpointercancel={handleSwipeEnd}
	>
		<progress class="compact-progress" max={$player.duration || 1} value={$player.currentTime} aria-label="Playback progress"></progress>
		<button class="player-track" type="button" aria-label={`Open ${track.title}`} onclick={onExpand}>
			<span class="player-art">
				{#if track.artwork}<z-image src={track.artwork} radius="sm" alt=""></z-image>{:else}<Icon name="music-notes" />{/if}
			</span>
			<span class="player-titles">
				<span class="media-title">{track.title}</span>
				<span class="media-artist">{track.artist}</span>
			</span>
		</button>
		<div class="player-center">
			<div class="transport">
				<z-button class="wide-control round-button" is-icon size="sm" kind={repeat === 'off' ? 'ghost' : 'soft'} aria-label={`Repeat ${repeat}`} onclick={player.cycleRepeat}>
					<Icon name={repeat === 'one' ? 'repeat-once' : 'repeat'} size="sm" />
				</z-button>
				<z-button class="wide-control round-button" is-icon size="sm" kind="ghost" aria-label="Previous" onclick={player.previous}>
					<Icon name="skip-back" size="sm" />
				</z-button>
				<z-button class="round-button" is-icon aria-label={playLabel} onclick={player.toggle}>
					<Icon name={$player.isPlaying ? 'pause' : 'play'} />
				</z-button>
				<z-button class="wide-control round-button" is-icon size="sm" kind="ghost" aria-label="Next" is-disabled={!hasNext} onclick={player.next}>
					<Icon name="skip-forward" size="sm" />
				</z-button>
			</div>
			<Scrubber class="bar-scrubber" time="sides" value={$player.currentTime} max={$player.duration} buffered={$player.buffered} onSeek={player.seek} />
		</div>
		<div class="player-end">
			<z-button class="wide-control round-button" is-icon kind="ghost" size="sm" aria-label={$player.isMuted ? 'Unmute' : 'Mute'} onclick={player.toggleMuted}>
				<Icon name={$player.isMuted || $player.volume === 0 ? 'speaker-x' : $player.volume < 0.5 ? 'speaker-low' : 'speaker-high'} size="sm" />
			</z-button>
			<input type="range" min="0" max="1" step="0.01" aria-label="Volume" value={$player.isMuted ? 0 : $player.volume} oninput={(event) => player.setVolume(event.currentTarget.valueAsNumber)} />
			<z-button class="round-button" is-icon kind="ghost" size="sm" aria-label="Close player" onclick={player.stop}><Icon name="x" size="sm" /></z-button>
		</div>
	</section>
{/if}

<style>
	.player-bar {
		position: relative;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--player-bar-height);
		padding: var(--space-2) var(--space-3);
		background: var(--surface-overlay);
		border: 1px solid var(--border-default);
		border-radius: var(--radius-lg);
		box-shadow: 0 4px 20px rgb(0 0 0 / 12%);
		overflow: hidden;
		touch-action: pan-x;
	}

	.compact-progress {
		position: absolute;
		inset: 0 0 auto;
		width: 100%;
		height: 2px;
		border: 0;
		accent-color: var(--text-primary);
	}

	.player-track,
	.player-end,
	.transport {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.player-track {
		min-width: 0;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: start;
		cursor: pointer;
	}

	.player-art {
		display: grid;
		place-items: center;
		flex: none;
		width: var(--track-row-art);
		aspect-ratio: 1;
		background: var(--surface-subtle);
		border-radius: var(--radius-sm);
	}

	.player-art z-image {
		width: 100%;
	}

	.player-titles {
		display: grid;
		min-width: 0;
	}

	.player-end input {
		width: clamp(48px, 7vw, 96px);
		accent-color: var(--text-primary);
	}

	@media (max-width: 699px) {
		.wide-control,
		.player-end input,
		.player-center :global(.bar-scrubber) {
			display: none;
		}
	}

	@media (min-width: 700px) {
		.player-bar {
			grid-template-columns: minmax(0, 1fr) minmax(230px, 2fr) minmax(0, 1fr);
		}

		.transport {
			justify-content: center;
		}

		.player-end {
			justify-content: flex-end;
		}

		.compact-progress {
			display: none;
		}
	}
</style>
