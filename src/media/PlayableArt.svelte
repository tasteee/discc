<script lang="ts">
	import type { CatalogTrackT } from '../data/types'
	import Artwork from '../parts/Artwork.svelte'
	import Icon from '../parts/Icon.svelte'
	import { player } from './player'
	import type { TrackT } from './player'
	import PlayingBars from './PlayingBars.svelte'

	type PlayableArtPropsT = {
		track: CatalogTrackT
		queue?: TrackT[]
		width: string
		// The big one on a track's own page.
		isLarge?: boolean
	}

	// A track's artwork plays it. A mouse gets play or pause
	// over a scrim on hover, and moving bars while it plays.
	// Touch has no hover, so there the picture stays clean.
	const props: PlayableArtPropsT = $props()
	const isCurrent = $derived($player.track?.id === props.track.id)
	const isPlaying = $derived(isCurrent && ($player.isPlaying || $player.isLoading))
	const isLoading = $derived(isCurrent && $player.isLoading && !$player.error)
	const canPlay = $derived(props.track.src !== '')
	const label = $derived(`${isPlaying ? 'Pause' : 'Play'} ${props.track.title}`)
	const iconSize = $derived(props.isLarge ? 'lg' : 'md')
	const handleClick = () => player.playTrack(props.track, props.queue)
</script>

{#snippet art()}
	<Artwork src={props.track.artwork} width={props.width} radius={props.isLarge ? 'lg' : 'sm'} isEager={props.isLarge} />
{/snippet}

{#if canPlay}
	<button type="button" class={{ 'is-active': isPlaying, 'is-large': props.isLarge }} aria-label={label} onclick={handleClick}>
		{@render art()}
		<span class="scrim">
			<span class="at-rest">
				{#if isLoading}
					<z-spinner size="sm"></z-spinner>
				{:else if isPlaying}
					<PlayingBars />
				{/if}
			</span>
			<span class="on-hover"><Icon name={isPlaying ? 'pause' : 'play'} size={iconSize} /></span>
		</span>
	</button>
{:else}
	{@render art()}
{/if}

<style>
	button {
		--art-radius: var(--radius-sm);
		display: block;
		position: relative;
		padding: 0;
		border: 0;
		border-radius: var(--art-radius);
		background: none;
		cursor: pointer;
	}

	.is-large {
		--art-radius: var(--radius-lg);
		width: 100%;
	}

	button:focus-visible {
		outline: 2px solid var(--border-focus);
		outline-offset: 2px;
	}

	/* Always dark with white on top, in both themes, since it
	   sits on a picture. */
	.scrim {
		position: absolute;
		inset: 0;
		display: none;
		place-items: center;
		border-radius: var(--art-radius);
		background: rgb(9 12 10 / 55%);
		color: white;
		opacity: 0;
		transition: opacity var(--motion-fast) var(--ease-move);
	}

	.scrim > span {
		grid-area: 1 / 1;
		display: grid;
	}

	.on-hover {
		opacity: 0;
	}

	@media (hover: hover) {
		.scrim {
			display: grid;
		}

		.is-active .scrim,
		button:focus-visible .scrim,
		button:hover .scrim,
		:global(.row:hover) .scrim {
			opacity: 1;
		}

		button:focus-visible .on-hover,
		button:hover .on-hover,
		:global(.row:hover) .on-hover {
			opacity: 1;
		}

		button:focus-visible .at-rest,
		button:hover .at-rest,
		:global(.row:hover) .at-rest {
			opacity: 0;
		}
	}

	/* The big picture moves its icon up a size. */
	.is-large .scrim > span {
		scale: 2;
	}

	@media (prefers-reduced-motion: reduce) {
		.scrim {
			transition: none;
		}
	}
</style>
