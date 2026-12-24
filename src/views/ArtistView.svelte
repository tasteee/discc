<script lang="ts">
	import { moveTrack } from '../data/studio.svelte'
	import type { ArtistT, CatalogTrackT, PlaylistT } from '../data/types'
	import PlayButton from '../media/PlayButton.svelte'
	import { openNewPlaylist, openProfile, openUpload } from '../owner/owner-dialogs.svelte'
	import FollowButton from '../parts/FollowButton.svelte'
	import Icon from '../parts/Icon.svelte'
	import IconButton from '../parts/IconButton.svelte'
	import MediaHeader from '../parts/MediaHeader.svelte'
	import PlaylistShelf from '../parts/PlaylistShelf.svelte'
	import ShareButton from '../parts/ShareButton.svelte'
	import SocialLinks from '../parts/SocialLinks.svelte'
	import TabRow from '../parts/TabRow.svelte'
	import TrackList from '../parts/TrackList.svelte'
	import { replaceTab, router } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'
	import AccountMenu from '../shell/AccountMenu.svelte'
	import Page from '../shell/Page.svelte'
	import { viewport } from '../shell/viewport.svelte'

	type ArtistViewPropsT = {
		artist: ArtistT
		tracks: CatalogTrackT[]
		playlists: PlaylistT[]
		isOwner?: boolean
	}

	// An artist's page. The owner sees the same page their
	// listeners do, plus the controls to change it.
	const props: ArtistViewPropsT = $props()

	const tabs = [
		{ value: 'tracks', label: 'Tracks' },
		{ value: 'playlists', label: 'Playlists' }
	]

	const hasTracks = $derived(props.tracks.length > 0)
	const hasPlaylists = $derived(props.playlists.length > 0)
	const hasTabs = $derived(props.isOwner || hasPlaylists)
	const isPlaylistsTab = $derived(hasTabs && router.tab === 'playlists')
	const currentTab = $derived(isPlaylistsTab ? 'playlists' : 'tracks')
	const shareTarget = $derived({ title: props.artist.name, path: buildArtistPath(props.artist.slug) })
	const handleNewPlaylist = () => openNewPlaylist()
</script>

{#snippet actions()}
	<PlayButton queue={props.tracks} hasLabel />
	<FollowButton artist={props.artist} />
{/snippet}

{#snippet tools()}
	{#if props.isOwner}
		<IconButton icon="pencil-simple" label="Edit profile" onClick={openProfile} />
	{/if}
	<ShareButton target={shareTarget} />
	{#if props.isOwner && viewport.isCompact}
		<AccountMenu artist={props.artist} isIcon />
	{/if}
{/snippet}

{#snippet byline()}
	<SocialLinks links={props.artist.links} />
{/snippet}

<Page title={props.artist.name}>
	<MediaHeader title={props.artist.name} image={props.artist.avatarUrl} fallbackIcon="user" banner={props.artist.headerUrl} description={props.artist.bio} byline={props.artist.links.length > 0 ? byline : undefined} {actions} {tools} />
	<z-column gap="3">
		{#if hasTabs}
			<TabRow label="Music" {tabs} value={currentTab} onChange={replaceTab}>
				{#snippet action()}
					{#if props.isOwner}
						<z-button size="sm" kind="ghost" onclick={isPlaylistsTab ? handleNewPlaylist : openUpload}>
							<Icon slot="start" name="plus" size="sm" />
							{isPlaylistsTab ? 'New playlist' : 'Upload'}
						</z-button>
					{/if}
				{/snippet}
			</TabRow>
		{/if}
		{#if !isPlaylistsTab && hasTracks}
			<TrackList tracks={props.tracks} pageArtistSlug={props.artist.slug} onMove={props.isOwner ? moveTrack : undefined} />
		{:else if !isPlaylistsTab && props.isOwner}
			<z-empty-state is-bordered heading="Upload your first track" description="You get a link anyone can listen to. No account needed.">
				<Icon slot="icon" name="music-notes" />
				<z-button onclick={openUpload}>Upload</z-button>
			</z-empty-state>
		{:else if !isPlaylistsTab}
			<z-empty-state is-bordered heading="No tracks yet" description={`New music from ${props.artist.name} shows up here.`}>
				<Icon slot="icon" name="music-notes" />
			</z-empty-state>
		{:else if hasPlaylists}
			<PlaylistShelf artistName={props.artist.name} playlists={props.playlists} />
		{:else}
			<z-empty-state is-bordered heading="Make your first playlist" description="Group your tracks, or songs you like from other artists.">
				<Icon slot="icon" name="playlist" />
				<z-button onclick={handleNewPlaylist}>New playlist</z-button>
			</z-empty-state>
		{/if}
	</z-column>
</Page>
