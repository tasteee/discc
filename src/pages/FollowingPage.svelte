<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import TrackRow from '../media/TrackRow.svelte'
	import { studio } from '../data/studio.svelte'
	import { getLibrary } from '../data/studio-api'
	import type { LibraryT } from '../data/studio-api'
	import type { ArtistT } from '../data/types'
	import FollowButton from '../parts/FollowButton.svelte'
	import LoadingPage from '../parts/LoadingPage.svelte'
	import { readSelection } from '../parts/read-value'
	import SaveButton from '../parts/SaveButton.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { replacePath } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'

	type FollowingTabT = 'new' | 'artists'

	// New songs from artists you follow, and who they are.
	// Only you see this.
	let selectedTab = $state<FollowingTabT>('new')
	let library = $state<LibraryT | undefined>(undefined)
	let hasFailed = $state(false)
	let hasRequested = false

	const loadLibrary = async () => {
		try {
			library = await getLibrary()
		} catch (libraryError) {
			console.error('tracks: following failed to load', libraryError)
			hasFailed = true
		}
	}

	$effect(() => {
		const isSignedOut = studio.status === 'signed-out' || studio.status === 'no-artist'
		if (isSignedOut) replacePath('/studio')
		const isReady = studio.status === 'ready'
		const shouldLoad = isReady && !hasRequested
		if (!shouldLoad) return
		hasRequested = true
		loadLibrary()
	})

	const isLoading = $derived(library === undefined && !hasFailed)
	const freshTracks = $derived(library?.freshTracks ?? [])
	const following = $derived(library?.following ?? [])
	const isNewTab = $derived(selectedTab === 'new')
	const hasFreshTracks = $derived(freshTracks.length > 0)
	const hasFollowing = $derived(following.length > 0)

	const handleTabChange = (event: Event) => {
		selectedTab = readSelection(event) as FollowingTabT
	}

	const describeArtist = (artist: ArtistT) => `/${artist.slug}`
	const handleRetry = () => window.location.reload()
</script>

{#if isLoading}
	<LoadingPage />
{:else}
	<div class="app-page">
		<SiteHeader />
		<div class="studio-toolbar">
			<z-heading tag="h1" size="xl">Following</z-heading>
			<span class="studio-toolbar-spacer"></span>
			<z-toggle-button-group value={[selectedTab]} onchange={handleTabChange}>
				<z-toggle-button-group-item value="new">New songs</z-toggle-button-group-item>
				<z-toggle-button-group-item value="artists">Artists</z-toggle-button-group-item>
			</z-toggle-button-group>
		</div>

		{#if hasFailed}
			<z-empty-state heading="Couldn't load this">
				Check your connection and try again.
				<z-button class="empty-action" kind="soft" onclick={handleRetry}>Try again</z-button>
			</z-empty-state>
		{:else if isNewTab}
			{#if hasFreshTracks}
				<div class="track-list">
					{#each freshTracks as track (track.id)}
						<TrackRow {track} queue={freshTracks}>
							<span class="row-action"><SaveButton {track} /></span>
						</TrackRow>
					{/each}
				</div>
			{:else}
				<z-empty-state heading="Nothing new yet">
					<span slot="icon"><Icon name="music-notes" /></span>
					Follow artists from their pages. Their new songs show up here.
				</z-empty-state>
			{/if}
		{:else if hasFollowing}
			<div class="track-list">
				{#each following as artist (artist.id)}
					<div class="choice-row">
						<z-avatar size="sm" name={artist.name} src={artist.avatarUrl}></z-avatar>
						<a class="choice-row-copy" href={buildArtistPath(artist.slug)}>
							<span>{artist.name}</span>
							<span class="muted">{describeArtist(artist)}</span>
						</a>
						<span class="row-action"><FollowButton {artist} /></span>
					</div>
				{/each}
			</div>
		{:else}
			<z-empty-state heading="Not following anyone">
				<span slot="icon"><Icon name="user-plus" /></span>
				Press Follow on an artist's page. Only you see who you follow.
			</z-empty-state>
		{/if}
	</div>
{/if}
