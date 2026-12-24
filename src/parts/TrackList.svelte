<script lang="ts">
	import TrackRow from '../media/TrackRow.svelte'
	import type { CatalogTrackT } from '../data/types'
	import { replaceListPage, router } from '../routing/router.svelte'
	import { viewport } from '../shell/viewport.svelte'
	import { tick } from 'svelte'
	import type { ActionT } from './ActionMenu.svelte'

	type TrackListPropsT = {
		tracks: CatalogTrackT[]
		// On an artist's own page, their name on every row
		// says nothing new.
		pageArtistSlug?: string
		// Given when the list is yours to reorder.
		onMove?: (fromIndex: number, toIndex: number) => void
		onRemove?: (track: CatalogTrackT) => void
	}

	// Every list of tracks in the app, ten at a time. Each row
	// plays the whole list from its own spot, page or no page.
	const props: TrackListPropsT = $props()
	const pageSize = 10
	const topBarHeight = 56
	let list = $state<HTMLElement>()

	// Deleting the last page's only track lands on the one
	// before it.
	const pageCount = $derived(Math.max(1, Math.ceil(props.tracks.length / pageSize)))
	const page = $derived(Math.min(router.listPage, pageCount))
	const firstIndex = $derived((page - 1) * pageSize)
	const shownTracks = $derived(props.tracks.slice(firstIndex, firstIndex + pageSize))
	const hasPages = $derived(pageCount > 1)
	const range = $derived(`${firstIndex + 1}–${firstIndex + shownTracks.length} of ${props.tracks.length}`)

	// A new page starts at its top, if that's out of view.
	const handlePageChange = async (event: CustomEvent<{ page: number }>) => {
		replaceListPage(event.detail.page)
		await tick()
		const isTopHidden = (list?.getBoundingClientRect().top ?? 0) < topBarHeight
		if (isTopHidden) list?.scrollIntoView({ block: 'start' })
	}

	const canMove = $derived(props.onMove !== undefined && shownTracks.length > 1)
	const canDrag = $derived(canMove && viewport.canDrag)
	const doesShowArtist = $derived(props.tracks.some((track) => track.artistSlug !== props.pageArtistSlug))
	const doesShowGenre = $derived(!viewport.isCompact && props.tracks.some((track) => track.genre))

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
		props.onMove?.(firstIndex + event.detail.oldIndex, firstIndex + event.detail.newIndex)
	}
</script>

{#snippet rows()}
	{#each shownTracks as track, index (track.id)}
		<TrackRow {track} queue={props.tracks} {doesShowArtist} {doesShowGenre} hasHandle={canDrag} listActions={buildListActions(track, firstIndex + index)} />
	{/each}
{/snippet}

<div class="list" bind:this={list}>
	{#if canDrag}
		<z-sortable handle=".drag-handle" onstart={handleDragStart} onsort={handleSort}>{@render rows()}</z-sortable>
	{:else}
		<div>{@render rows()}</div>
	{/if}
	{#if hasPages}
		<div class="pages">
			<z-text tag="span" size="sm" color="muted">{range}</z-text>
			<z-pagination aria-label="Track pages" {page} total={pageCount} onchange={handlePageChange}></z-pagination>
		</div>
	{/if}
</div>

<style>
	/* Leaves the tabs showing above the first row. */
	.list {
		scroll-margin-top: 4rem;
	}

	.pages {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		margin-top: var(--space-2);
		padding-top: var(--space-3);
		border-top: 1px solid var(--border-default);
		font-variant-numeric: tabular-nums;
	}
</style>
