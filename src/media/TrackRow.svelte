<script lang="ts">
	import type { CatalogTrackT } from '../data/types'
	import { formatDuration } from '../parts/format-media'
	import Icon from '../parts/Icon.svelte'
	import TrackMenu from '../parts/TrackMenu.svelte'
	import type { ActionT } from '../parts/ActionMenu.svelte'
	import VisibilityBadge from '../parts/VisibilityBadge.svelte'
	import { navigate } from '../routing/router.svelte'
	import { buildTrackPath } from '../routing/routes'
	import { player } from './player'
	import type { TrackT } from './player'
	import PlayableArt from './PlayableArt.svelte'

	type TrackRowPropsT = {
		track: CatalogTrackT
		queue: TrackT[]
		doesShowArtist?: boolean
		doesShowGenre?: boolean
		hasHandle?: boolean
		listActions?: ActionT[]
	}

	// Press anywhere on the row to play it, and again to pause.
	// The track's own page is in the menu.
	const props: TrackRowPropsT = $props()
	const track = $derived(props.track)
	const isCurrent = $derived($player.track?.id === track.id)
	const canPlay = $derived(track.src !== '')
	const controlTags = ['BUTTON', 'Z-BUTTON', 'Z-MENU']

	// With nothing to play, as in the static preview, the row
	// opens the track's page instead.
	const handlePress = () => {
		if (canPlay) return player.playTrack(track, props.queue)
		navigate(buildTrackPath(track.artistSlug, track.slug))
	}

	const handleRowPress = (event: MouseEvent) => {
		const isOnControl = event.composedPath().some((entry) => entry instanceof Element && controlTags.includes(entry.tagName))
		if (!isOnControl) handlePress()
	}
</script>

<div class={['row', { 'is-current': isCurrent }]}>
	<z-list-row is-clickable onclick={handleRowPress}>
		<div class={['cells', { 'has-genre': props.doesShowGenre }]}>
			{#if props.hasHandle}
				<z-button class="drag-handle" kind="ghost" size="xs" is-icon aria-label={`Drag to reorder ${track.title}`}>
					<Icon name="dots-six-vertical" size="sm" />
				</z-button>
			{/if}
			<PlayableArt {track} queue={props.queue} width="2.75rem" />
			<div class="names">
				<z-text tag="span" weight={500} color={isCurrent ? 'secondary' : 'strong'}>{track.title}</z-text>
				{#if props.doesShowArtist}
					<z-text tag="span" size="sm" color="muted">{track.artist}</z-text>
				{/if}
			</div>
			{#if props.doesShowGenre}
				<z-text tag="span" size="sm" color="muted">{track.genre}</z-text>
			{/if}
			<div class="badge"><VisibilityBadge visibility={track.visibility} /></div>
			<z-text tag="span" size="sm" color="muted" class="duration">{track.duration ? formatDuration(track.duration) : ''}</z-text>
			<TrackMenu {track} listActions={props.listActions} />
		</div>
	</z-list-row>
</div>

<style>
	.row {
		--z-list-row-padding: var(--space-2) 0;
		--z-list-row-hover-bg: transparent;
		--bleed: var(--space-4);
		--line: var(--border-default);
		position: relative;
	}

	.row + :global(.row) {
		border-top: 1px solid var(--line);
	}

	/* The highlight reaches past the page's edges, so the
	   artwork can sit right on them. */
	.row::before {
		content: '';
		position: absolute;
		inset: 0 calc(var(--bleed) * -1);
		border-radius: var(--radius-lg);
	}

	.is-current::before {
		background: color-mix(in oklch, var(--accent-secondary) 8%, transparent);
	}

	/* Hairlines give way around a lit row. */
	.is-current,
	.is-current + :global(.row) {
		--line: transparent;
	}

	@media (hover: hover) {
		.row:not(.is-current):hover::before {
			background: color-mix(in oklch, var(--text-primary) 6%, transparent);
		}

		.row:hover,
		.row:hover + :global(.row) {
			--line: transparent;
		}
	}

	.cells {
		position: relative;
		flex: 1;
		display: grid;
		grid-template-columns: 2.75rem minmax(0, 1fr) auto 3rem 2rem;
		gap: var(--space-3);
		align-items: center;
		min-width: 0;
		min-height: 2.75rem;
	}

	.has-genre {
		grid-template-columns: 2.75rem minmax(0, 1fr) 10rem 5.5rem 3rem 2rem;
	}

	.names {
		display: grid;
		min-width: 0;
	}

	.names > :global(z-text)::part(base) {
		line-height: 1.35;
	}

	.badge {
		display: flex;
		justify-content: end;
	}

	.cells :global(.duration) {
		text-align: end;
		font-variant-numeric: tabular-nums;
	}

	/* Out in the highlight's edge, so it takes no column. */
	.cells :global(.drag-handle) {
		position: absolute;
		left: calc(var(--bleed) * -1);
		width: var(--bleed);
		opacity: 0;
		cursor: grab;
	}

	.row:hover :global(.drag-handle) {
		opacity: 1;
	}

	@media (max-width: 47.99rem) {
		.row {
			--bleed: var(--space-2);
		}

		.cells {
			grid-template-columns: 2.75rem minmax(0, 1fr) auto auto 2rem;
			gap: var(--space-2);
		}
	}
</style>
