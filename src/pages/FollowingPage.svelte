<script lang="ts">
	import Icon from '../parts/Icon.svelte'
		import { studio } from '../data/studio.svelte'
	import { getLibrary } from '../data/studio-api'
	import type { LibraryT } from '../data/studio-api'
	import FollowButton from '../parts/FollowButton.svelte'
	import PageHeader from '../parts/PageHeader.svelte'
	import { readSelection } from '../parts/read-value'
	import TrackList from '../parts/TrackList.svelte'
	import { trackLoad } from '../data/page-loads'
	import { replacePath, replaceTab, router } from '../routing/router.svelte'
	import Page from '../shell/Page.svelte'
	import PageFailure from '../shell/PageFailure.svelte'
	import PageSkeleton from '../shell/PageSkeleton.svelte'
	import { buildArtistPath } from '../routing/routes'

	// New songs from artists you follow, and who they are.
	// Only you see this.
	let library = $state<LibraryT | undefined>(undefined)
	let hasFailed = $state(false)
	let hasRequested = false

	const loadLibrary = async () => {
		try {
			library = await trackLoad(getLibrary())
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

	const isLoading = $derived(library === undefined && !hasFailed && studio.status !== 'failed')
	const freshTracks = $derived(library?.freshTracks ?? [])
	const following = $derived(library?.following ?? [])
	const isArtistsTab = $derived(router.tab === 'artists')
	const currentTab = $derived(isArtistsTab ? 'artists' : 'new')
	const hasFreshTracks = $derived(freshTracks.length > 0)
	const hasFollowing = $derived(following.length > 0)

	const tabs = [
		{ value: 'new', label: 'New tracks' },
		{ value: 'artists', label: 'Artists' }
	]

	const handleTabChange = (event: Event) => replaceTab(readSelection(event))
</script>

{#if isLoading}
	<PageSkeleton />
{:else if hasFailed || library === undefined}
	<PageFailure />
{:else}
	<Page title="Following">
		<PageHeader title="Following" description="New music from artists you follow. Only you see this." />
		<z-column gap="4">
			<z-tabs aria-label="Following" {tabs} value={currentTab} onchange={handleTabChange}></z-tabs>
			{#if !isArtistsTab && hasFreshTracks}
				<TrackList tracks={freshTracks} />
			{:else if !isArtistsTab}
				<z-empty-state is-bordered heading="Nothing new yet" description="Follow an artist from their page and their new tracks show up here.">
					<Icon slot="icon" name="music-notes" />
				</z-empty-state>
			{:else if hasFollowing}
				<z-list>
					{#each following as artist (artist.id)}
						<z-list-row>
							<z-avatar name={artist.name} src={artist.avatarUrl}></z-avatar>
							<z-column>
								<z-link href={buildArtistPath(artist.slug)} tone="primary">{artist.name}</z-link>
								<z-text tag="span" size="sm" color="muted">/{artist.slug}</z-text>
							</z-column>
							<FollowButton {artist} />
						</z-list-row>
					{/each}
				</z-list>
			{:else}
				<z-empty-state is-bordered heading="Not following anyone" description="Press Follow on an artist's page. Only you see who you follow.">
					<Icon slot="icon" name="user-plus" />
				</z-empty-state>
			{/if}
		</z-column>
	</Page>
{/if}
