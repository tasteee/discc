<script lang="ts">
	import TrackRow from '../media/TrackRow.svelte'
	import type { CatalogTrackT } from '../data/types'
	import { checkIsSignedInArtist } from '../data/viewer.svelte'
	import { readSort } from '../owner/read-sort'
	import { viewport } from '../shell/viewport.svelte'
	import type { ActionT } from './ActionMenu.svelte'
	import TrackMenu from './TrackMenu.svelte'

	type TrackListPropsT = {
		tracks: CatalogTrackT[]
		// Given when the list is yours to reorder.
		onMove?: (fromIndex: number, toIndex: number) => void
		onRemove?: (track: CatalogTrackT) => void
	}

	// Every list of tracks in the app. Each row plays the
	// whole list from its own spot.
	const props: TrackListPropsT = $props()
	const canMove = $derived(props.onMove !== undefined && props.tracks.length > 1)
	const canDrag = $derived(canMove && viewport.canDrag)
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

	const handleSort = (event: Parameters<typeof readSort>[0]) => {
		const { oldIndex, newIndex } = readSort(event)
		props.onMove?.(oldIndex, newIndex)
	}
</script>

{#snippet rows()}
	{#each props.tracks as track, index (track.id)}
		<TrackRow {track} queue={props.tracks} hasHandle={canDrag}>
			{#if hasMenu}
				<TrackMenu {track} listActions={buildListActions(track, index)} />
			{/if}
		</TrackRow>
	{/each}
{/snippet}

<z-list>
	{#if canDrag}
		<z-sortable handle=".drag-handle" onsort={handleSort}>{@render rows()}</z-sortable>
	{:else}
		<z-column>{@render rows()}</z-column>
	{/if}
</z-list>
