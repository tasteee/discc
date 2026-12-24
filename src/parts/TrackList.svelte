<script lang="ts">
	import TrackRow from '../media/TrackRow.svelte'
	import type { CatalogTrackT } from '../data/types'

	type TrackListPropsT = {
		tracks: CatalogTrackT[]
	}

	// Every row plays the whole list from its own spot.
	const props: TrackListPropsT = $props()
</script>

<div class="track-list">
	{#each props.tracks as track (track.id)}
		<TrackRow {track} queue={props.tracks} />
	{/each}
</div>
