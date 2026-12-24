<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import TrackRow from '../media/TrackRow.svelte'
	import { studio } from '../data/studio.svelte'
	import GuestTrackMenu from '../owner/GuestTrackMenu.svelte'
	import LoadingPage from '../parts/LoadingPage.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { replacePath } from '../routing/router.svelte'

	// Songs you saved from other artists. Each "⋯" can put
	// one in a playlist.
	$effect(() => {
		const isSignedOut = studio.status === 'signed-out' || studio.status === 'no-artist'
		if (isSignedOut) replacePath('/studio')
	})

	const isLoading = $derived(studio.status === 'loading')
	const savedTracks = $derived(studio.savedTracks)
	const hasSavedTracks = $derived(savedTracks.length > 0)
</script>

{#if isLoading}
	<LoadingPage />
{:else}
	<div class="app-page">
		<SiteHeader />
		<div class="studio-toolbar">
			<z-heading tag="h1" size="xl">Saved</z-heading>
		</div>
		{#if hasSavedTracks}
			<div class="track-list">
				{#each savedTracks as track (track.id)}
					<TrackRow {track} queue={savedTracks}>
						<span class="row-action"><GuestTrackMenu {track} /></span>
					</TrackRow>
				{/each}
			</div>
		{:else}
			<z-empty-state heading="No saved songs">
				<span slot="icon"><Icon name="bookmark-simple" /></span>
				Press Save on another artist's song. Then you can add it to your playlists.
			</z-empty-state>
		{/if}
	</div>
{/if}
