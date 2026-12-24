<script lang="ts">
	import { moveTrack } from '../data/studio.svelte'
	import type { ArtistT, CatalogTrackT, PlaylistT } from '../data/types'
	import PlayButton from '../media/PlayButton.svelte'
	import { openNewPlaylist, openProfile, openUpload } from '../owner/owner-dialogs.svelte'
	import FollowButton from '../parts/FollowButton.svelte'
	import { formatPlaylistCount, formatTrackCount } from '../parts/format-count'
	import Icon from '../parts/Icon.svelte'
	import MediaHeader from '../parts/MediaHeader.svelte'
	import PlaylistShelf from '../parts/PlaylistShelf.svelte'
	import { readSelection } from '../parts/read-value'
	import ShareButton from '../parts/ShareButton.svelte'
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
	const facts = $derived([formatTrackCount(props.tracks.length), hasPlaylists ? formatPlaylistCount(props.playlists.length) : ''])
	const shareTarget = $derived({ title: props.artist.name, path: buildArtistPath(props.artist.slug) })
	const handleTabChange = (event: Event) => replaceTab(readSelection(event))
	const handleNewPlaylist = () => openNewPlaylist()
</script>

{#snippet actions()}
	<PlayButton queue={props.tracks} hasLabel />
	<FollowButton artist={props.artist} />
	{#if props.isOwner}
		<z-button kind="soft" onclick={openProfile}>
			<Icon slot="start" name="pencil-simple" size="sm" />
			Edit
		</z-button>
	{/if}
	<ShareButton target={shareTarget} />
	{#if props.isOwner && viewport.isCompact}
		<AccountMenu artist={props.artist} isIcon />
	{/if}
{/snippet}

{#snippet byline()}
	{#each props.artist.links as link (link.url)}
		<z-link href={link.url} size="sm" tone="primary" is-external>{link.label}</z-link>
	{/each}
{/snippet}

<Page title={props.artist.name}>
	{#if props.artist.headerUrl}
		<z-image src={props.artist.headerUrl} alt="" ratio="4/1" radius="lg" is-eager></z-image>
	{/if}
	<MediaHeader kind="Artist" title={props.artist.name} image={props.artist.avatarUrl} description={props.artist.bio} {facts} {byline} {actions} />
	<z-column gap="4">
		{#if hasTabs}
			<z-row aligns-x="between" aligns-y="center" min-height="40px">
				<z-tabs aria-label="Music" {tabs} value={currentTab} onchange={handleTabChange}></z-tabs>
				{#if props.isOwner && isPlaylistsTab && hasPlaylists}
					<z-button size="sm" kind="soft" onclick={handleNewPlaylist}>
						<Icon slot="start" name="plus" size="sm" />
						New playlist
					</z-button>
				{/if}
			</z-row>
		{/if}
		{#if !isPlaylistsTab && hasTracks}
			<TrackList tracks={props.tracks} onMove={props.isOwner ? moveTrack : undefined} />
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
