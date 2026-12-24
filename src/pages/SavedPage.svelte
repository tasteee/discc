<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import { formatTrackCount } from '../parts/format-count'
	import Icon from '../parts/Icon.svelte'
	import PageHeader from '../parts/PageHeader.svelte'
	import TrackList from '../parts/TrackList.svelte'
	import { replacePath } from '../routing/router.svelte'
	import Page from '../shell/Page.svelte'
	import PageFailure from '../shell/PageFailure.svelte'
	import PageSkeleton from '../shell/PageSkeleton.svelte'

	// Tracks you saved from other artists.
	$effect(() => {
		const isSignedOut = studio.status === 'signed-out' || studio.status === 'no-artist'
		if (isSignedOut) replacePath('/studio')
	})

	const hasSavedTracks = $derived(studio.savedTracks.length > 0)
	const description = $derived(hasSavedTracks ? `${formatTrackCount(studio.savedTracks.length)} from other artists. Only you see this.` : 'Tracks you keep from other artists. Only you see this.')
</script>

{#if studio.status === 'failed'}
	<PageFailure />
{:else if studio.status !== 'ready'}
	<PageSkeleton />
{:else}
	<Page title="Saved">
		<PageHeader title="Saved" {description} />
		{#if hasSavedTracks}
			<TrackList tracks={studio.savedTracks} />
		{:else}
			<z-empty-state is-bordered heading="Nothing saved yet" description="Press Save on another artist's track. Then you can add it to your playlists.">
				<Icon slot="icon" name="bookmark-simple" />
			</z-empty-state>
		{/if}
	</Page>
{/if}
