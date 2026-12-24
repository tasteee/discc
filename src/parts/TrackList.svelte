<script lang="ts">
	import type { Snippet } from 'svelte'
	import TrackRow from '../media/TrackRow.svelte'
	import type { CatalogTrackT } from '../data/types'
	import { checkIsSignedInArtist } from '../data/viewer.svelte'
	import { viewport } from '../shell/viewport.svelte'
	import type { ActionT } from './ActionMenu.svelte'
	import Panel from './Panel.svelte'
	import TrackMenu from './TrackMenu.svelte'

	type TrackListPropsT = {
		title?: string
		action?: Snippet
		tracks: CatalogTrackT[]
		// On an artist's own page, their name on every row
		// says nothing new.
		pageArtistSlug?: string
		// Given when the list is yours to reorder.
		onMove?: (fromIndex: number, toIndex: number) => void
		onRemove?: (track: CatalogTrackT) => void
	}

	// Every list of tracks in the app. Each row plays the
	// whole list from its own spot.
	const props: TrackListPropsT = $props()
	const canMove = $derived(props.onMove !== undefined && props.tracks.length > 1)
	const canDrag = $derived(canMove && viewport.canDrag)
	const doesShowArtist = $derived(props.tracks.some((track) => track.artistSlug !== props.pageArtistSlug))
	const doesShowGenre = $derived(!viewport.isCompact && props.tracks.some((track) => track.genre))
	const hasMenu = $derived(checkIsSignedInArtist())

	const buildListActions = (track: CatalogTrackT, index: number): ActionT[] => {
		const { onMove, onRemove } = props
		const isLast = index === props.tracks.length - 1
		const result: ActionT[] = []
		if (onMove && index > 0) result.push({ label: 'Move up', run: () => onMove(index, index - 1) })
		if (onMove && !isLast) result.push({ label: 'Move down', run: () => onMove(index, index + 1) })
		if (onRemove) result.push({ label: 'Remove from playlist', run: () => onRemove(track) })
		return result
	}

	// Zest moves the dragged row on drop. It goes back to its
	// exact old spot, so Svelte can move it with the data.
	let draggedRow: Element | undefined
	let nodeAfterDragged: Node | null = null

	const handleDragStart = (event: CustomEvent<{ index: number }>) => {
		const list = event.currentTarget as HTMLElement
		// The drop placeholder sits right before the dragged row.
		draggedRow = list.children[event.detail.index + 1]
		nodeAfterDragged = draggedRow?.nextSibling ?? null
	}

	const handleSort = (event: CustomEvent<{ oldIndex: number; newIndex: number }>) => {
		const list = event.currentTarget as HTMLElement
		if (draggedRow) list.insertBefore(draggedRow, nodeAfterDragged)
		props.onMove?.(event.detail.oldIndex, event.detail.newIndex)
	}
</script>

{#snippet rows()}
	{#each props.tracks as track, index (track.id)}
		{#snippet menu()}
			<TrackMenu {track} listActions={buildListActions(track, index)} />
		{/snippet}
		<TrackRow {track} queue={props.tracks} position={index + 1} {doesShowArtist} {doesShowGenre} hasHandle={canDrag} menu={hasMenu ? menu : undefined} />
	{/each}
{/snippet}

<Panel title={props.title} action={props.action}>
	{#if canDrag}
		<z-sortable handle=".drag-handle" onstart={handleDragStart} onsort={handleSort}>{@render rows()}</z-sortable>
	{:else}
		{@render rows()}
	{/if}
</Panel>
