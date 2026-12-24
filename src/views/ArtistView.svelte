<script lang="ts">
	import { moveTrack } from '../data/studio.svelte'
	import type { ArtistT, CatalogTrackT, PlaylistT } from '../data/types'
	import { openNewPlaylist, openProfile, openUpload } from '../owner/owner-dialogs.svelte'
	import Icon from '../parts/Icon.svelte'
	import IconButton from '../parts/IconButton.svelte'
	import MediaHeader from '../parts/MediaHeader.svelte'
	import PlaylistGrid from '../parts/PlaylistGrid.svelte'
	import PlaylistList from '../parts/PlaylistList.svelte'
	import Section from '../parts/Section.svelte'
	import ShareButton from '../parts/ShareButton.svelte'
	import SocialLinks from '../parts/SocialLinks.svelte'
	import TrackList from '../parts/TrackList.svelte'
	import { replaceTab, router } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'
	import Page from '../shell/Page.svelte'
	import { viewport } from '../shell/viewport.svelte'

	type ArtistViewPropsT = {
		artist: ArtistT
		tracks: CatalogTrackT[]
		playlists: PlaylistT[]
		isOwner?: boolean
	}

	// An artist's page: who they are, then their tracks with
	// their playlists alongside. Without room for both, tabs
	// switch between them. The owner sees what listeners do,
	// plus the controls to change it.
	const props: ArtistViewPropsT = $props()

	const tabs = $derived([
		{ value: 'tracks', label: 'Tracks', count: props.tracks.length },
		{ value: 'playlists', label: 'Playlists', count: props.playlists.length }
	])

	const hasTracks = $derived(props.tracks.length > 0)
	const hasPlaylists = $derived(props.playlists.length > 0)
	// A listener never gets a list with nothing in it.
	const doesShowPlaylists = $derived(props.isOwner || hasPlaylists)
	const isSideBySide = $derived(doesShowPlaylists && viewport.isWide)
	const hasTabs = $derived(doesShowPlaylists && !viewport.isWide)
	const isPlaylistsTab = $derived(hasTabs && router.tab === 'playlists')
	const currentTab = $derived(isPlaylistsTab ? 'playlists' : 'tracks')
	const hasLinks = $derived(props.artist.links.length > 0)
	// A new artist's profile says what to do with it.
	const isBlank = $derived(props.isOwner && props.artist.avatarUrl === '' && props.artist.bio === '')
	const shareTarget = $derived({ title: props.artist.name, path: buildArtistPath(props.artist.slug) })
	const handleNewPlaylist = () => openNewPlaylist()
</script>

{#snippet actions()}
	{#if props.isOwner}
		<IconButton icon="pencil-simple" label="Edit profile" onClick={openProfile} />
	{/if}
	<ShareButton target={shareTarget} />
{/snippet}

{#snippet links()}
	<SocialLinks links={props.artist.links} />
{/snippet}

{#snippet setUp()}
	<z-button kind="outline" size="sm" onclick={openProfile}>Add a photo and bio</z-button>
{/snippet}

{#snippet addTracks()}
	{#if props.isOwner}
		<IconButton isMain icon="plus" label="Add tracks" onClick={openUpload} />
	{/if}
{/snippet}

{#snippet addPlaylist()}
	{#if props.isOwner}
		<IconButton isMain={hasTabs} isSmall icon="plus" label="New playlist" onClick={handleNewPlaylist} />
	{/if}
{/snippet}

{#snippet tracks()}
	{#if hasTracks}
		<TrackList tracks={props.tracks} pageArtistSlug={props.artist.slug} onMove={props.isOwner ? moveTrack : undefined} />
	{:else if props.isOwner}
		<z-empty-state heading="Add your first track" description="Upload any audio or video file. You get a link anyone can listen to, no account needed.">
			<Icon slot="icon" name="music-notes" size="lg" />
			<z-button tone="secondary" onclick={openUpload}>Add tracks</z-button>
		</z-empty-state>
	{:else}
		<z-empty-state heading="No tracks yet" description={`New music from ${props.artist.name} shows up here.`}>
			<Icon slot="icon" name="music-notes" size="lg" />
		</z-empty-state>
	{/if}
{/snippet}

{#snippet noPlaylists()}
	<z-empty-state heading="Make a playlist" description="Put your tracks in an order worth sharing. Each playlist gets its own link.">
		<Icon slot="icon" name="playlist" size="lg" />
		<z-button kind={hasTabs ? 'solid' : 'outline'} tone={hasTabs ? 'secondary' : 'neutral'} onclick={handleNewPlaylist}>New playlist</z-button>
	</z-empty-state>
{/snippet}

<Page title={props.artist.name}>
	<MediaHeader title={props.artist.name} image={props.artist.avatarUrl} fallbackIcon="user" description={props.artist.bio} {actions} footer={isBlank ? setUp : hasLinks ? links : undefined} />
	{#if isSideBySide}
		<z-grid columns="minmax(0, 1fr) 20rem" gap="12" aligns-y="start">
			<Section title="Tracks" count={props.tracks.length} action={addTracks}>{@render tracks()}</Section>
			<Section title="Playlists" count={props.playlists.length} action={addPlaylist}>
				{#if hasPlaylists}
					<PlaylistList playlists={props.playlists} />
				{:else}
					{@render noPlaylists()}
				{/if}
			</Section>
		</z-grid>
	{:else}
		<Section title={hasTabs ? 'Music' : 'Tracks'} count={hasTabs ? undefined : props.tracks.length} tabs={hasTabs ? tabs : undefined} tab={currentTab} onTabChange={replaceTab} action={isPlaylistsTab ? addPlaylist : addTracks}>
			{#if !isPlaylistsTab}
				{@render tracks()}
			{:else if hasPlaylists}
				<PlaylistGrid playlists={props.playlists} />
			{:else}
				{@render noPlaylists()}
			{/if}
		</Section>
	{/if}
</Page>
