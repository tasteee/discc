<script lang="ts">
	import type { CatalogTrackT } from '../data/types'
	import { formatDuration } from '../parts/format-media'
	import Icon from '../parts/Icon.svelte'
	import TrackMenu from '../parts/TrackMenu.svelte'
	import type { ActionT } from '../parts/ActionMenu.svelte'
	import VisibilityBadge from '../parts/VisibilityBadge.svelte'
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
	const controlTags = ['BUTTON', 'Z-BUTTON', 'Z-MENU']

	const handleRowPress = (event: MouseEvent) => {
		const isOnControl = event.composedPath().some((entry) =>
			entry instanceof Element && (controlTags.includes(entry.tagName) || entry.classList.contains('drag-handle'))
		)
		if (!isOnControl) player.playTrack(track, props.queue)
	}
</script>

<!-- Keyboard users can play via the artwork button inside the row. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<z-list-row class={isCurrent ? 'is-current' : undefined} role="listitem" is-clickable onclick={handleRowPress}>
	<z-grid
		columns="auto minmax(0, 1fr) auto auto 2rem"
		medium-columns={props.doesShowGenre ? 'auto minmax(0, 1fr) 7rem 5.5rem 3rem 2rem' : 'auto minmax(0, 1fr) auto 3rem 2rem'}
		gap="2"
		aligns-y="center"
	>
		<z-row gap="1" aligns-y="center">
			{#if props.hasHandle}
				<z-center class="drag-handle" min-height="var(--control-height-xs)" aria-hidden="true">
					<Icon name="dots-six-vertical" size="sm" />
				</z-center>
			{/if}
			<PlayableArt {track} queue={props.queue} width="2.75rem" />
		</z-row>
		<z-column class="names">
			<z-text tag="span" weight={isCurrent ? 700 : 500} color="strong">{track.title}</z-text>
			{#if props.doesShowArtist}
				<z-text tag="span" size="sm" color="muted">{track.artist}</z-text>
			{/if}
		</z-column>
		{#if props.doesShowGenre}
			<z-text tag="span" size="sm" color="muted">{track.genre}</z-text>
		{/if}
		<z-row aligns-x="end"><VisibilityBadge visibility={track.visibility} /></z-row>
		<z-text tag="span" size="sm" color="muted" class="duration">{track.duration ? formatDuration(track.duration) : ''}</z-text>
		<TrackMenu {track} listActions={props.listActions} />
	</z-grid>
</z-list-row>

<style>
	.is-current {
		--z-list-row-hover-bg: var(--surface-subtle);
	}

	.is-current::part(base) {
		background: var(--surface-subtle);
	}

	.names {
		overflow-wrap: anywhere;
	}

	.duration {
		text-align: end;
		font-variant-numeric: tabular-nums;
	}

	.drag-handle {
		width: var(--control-height-xs);
		cursor: grab;
	}
</style>
