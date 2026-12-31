<script lang="ts">
	import type { CatalogTrackT } from '../data/types'
	import TrackRow from '../media/TrackRow.svelte'
	import { viewport } from '../shell/viewport.svelte'
	import type { ActionT } from './ActionMenu.svelte'
	import ReorderableList from './ReorderableList.svelte'

	const props: {
		tracks: CatalogTrackT[]
		pageArtistSlug?: string
		onMove?: (fromIndex: number, toIndex: number) => void
		onRemove?: (track: CatalogTrackT) => void
	} = $props()

	const doesShowArtist = $derived(props.tracks.some((track) => track.artistSlug !== props.pageArtistSlug))
	const doesShowGenre = $derived(!viewport.isCompact && props.tracks.some((track) => track.genre))

	const buildListActions = (track: CatalogTrackT, index: number): ActionT[] => {
		const { onMove, onRemove } = props
		const result: ActionT[] = []
		if (onMove && index > 0) result.push({ label: 'Move up', run: () => onMove(index, index - 1) })
		if (onMove && index < props.tracks.length - 1) result.push({ label: 'Move down', run: () => onMove(index, index + 1) })
		if (onRemove) result.push({ label: 'Remove from playlist', run: () => onRemove(track) })
		return result
	}
</script>

<ReorderableList label="Tracks" onMove={props.tracks.length > 1 ? props.onMove : undefined}>
	{#snippet children(hasHandle)}
		{#each props.tracks as track, index (track.id)}
			<TrackRow {track} queue={props.tracks} {doesShowArtist} {doesShowGenre} {hasHandle} listActions={buildListActions(track, index)} />
		{/each}
	{/snippet}
</ReorderableList>
