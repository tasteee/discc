<script lang="ts">
	import { checkIsOwnSlug, moveTrack, studio } from '../data/studio.svelte'
	import type { ArtistT, CatalogTrackT, PlaylistT } from '../data/types'
	import PlayButton from '../media/PlayButton.svelte'
	import { openNewPlaylist, openProfile, openUpload } from '../owner/owner-dialogs.svelte'
	import Artwork from '../parts/Artwork.svelte'
	import FollowButton from '../parts/FollowButton.svelte'
	import Icon from '../parts/Icon.svelte'
	import IconButton from '../parts/IconButton.svelte'
	import Panel from '../parts/Panel.svelte'
	import PlaylistList from '../parts/PlaylistList.svelte'
	import ShareButton from '../parts/ShareButton.svelte'
	import SocialLinks from '../parts/SocialLinks.svelte'
	import TrackList from '../parts/TrackList.svelte'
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

	// An artist's page: who they are, then their tracks with
	// playlists beside them. The owner sees the same page
	// their listeners do, plus the controls to change it.
	const props: ArtistViewPropsT = $props()

	const hasTracks = $derived(props.tracks.length > 0)
	const hasLinks = $derived(props.artist.links.length > 0)
	const bannerRatio = $derived(viewport.isCompact ? 3 : 5)
	const shareTarget = $derived({ title: props.artist.name, path: buildArtistPath(props.artist.slug) })

	// Your own are worked out here, so a playlist moves the
	// moment you add someone else's song.
	const ownTrackIds = $derived(new Set(studio.tracks.map((track) => track.id)))

	// A pick is a playlist with other artists' songs in it.
	const checkIsPick = (playlist: PlaylistT) => {
		if (!checkIsOwnSlug(playlist.artistSlug)) return playlist.hasGuests
		return playlist.trackIds.some((trackId) => !ownTrackIds.has(trackId))
	}

	const picks = $derived(props.playlists.filter(checkIsPick))
	const ownPlaylists = $derived(props.playlists.filter((playlist) => !checkIsPick(playlist)))
	const hasPicks = $derived(picks.length > 0)
	const hasOwnPlaylists = $derived(ownPlaylists.length > 0)
	const hasAside = $derived(props.isOwner || props.playlists.length > 0)
	const handleNewPlaylist = () => openNewPlaylist()
</script>

{#snippet uploadAction()}
	{#if props.isOwner}
		<z-button size="sm" kind="outline" onclick={openUpload}>
			<Icon slot="start" name="plus" size="sm" />
			Upload
		</z-button>
	{/if}
{/snippet}

{#snippet playlistAction()}
	{#if props.isOwner}
		<z-button size="sm" kind="outline" onclick={handleNewPlaylist}>
			<Icon slot="start" name="plus" size="sm" />
			New
		</z-button>
	{/if}
{/snippet}

<Page title={props.artist.name}>
	<z-column gap="4">
		<z-card kind="filled" gap="5">
			{#if props.artist.headerUrl}
				<!-- Column widths match the picture ratios, so both are the same height. -->
				<z-grid columns={`minmax(0, 1fr) minmax(0, ${bannerRatio}fr)`} gap="3">
					<Artwork src={props.artist.avatarUrl} width="100%" fallbackIcon="user" isEager />
					<z-image src={props.artist.headerUrl} alt="" ratio={`${bannerRatio}/1`} is-eager></z-image>
				</z-grid>
			{/if}
			<z-row gap="5" aligns-x="between" aligns-y="center" stack-below="medium">
				<z-row gap="5" aligns-y="center" stack-below="medium">
					{#if !props.artist.headerUrl}
						<Artwork src={props.artist.avatarUrl} width={viewport.isCompact ? '80px' : '112px'} fallbackIcon="user" isEager />
					{/if}
					<z-column gap="2">
						<z-heading tag="h1" size="md">{props.artist.name}</z-heading>
						{#if props.artist.bio}
							<z-box max-width="36rem"><z-text color="muted">{props.artist.bio}</z-text></z-box>
						{/if}
						{#if hasLinks}
							<SocialLinks links={props.artist.links} />
						{/if}
					</z-column>
				</z-row>
				<z-row gap="2" aligns-y="center">
					<PlayButton queue={props.tracks} hasLabel />
					<FollowButton artist={props.artist} />
					{#if props.isOwner}
						<IconButton icon="pencil-simple" label="Edit profile" onClick={openProfile} />
					{/if}
					<ShareButton target={shareTarget} />
					{#if props.isOwner && viewport.isCompact}
						<AccountMenu artist={props.artist} isIcon />
					{/if}
				</z-row>
			</z-row>
		</z-card>

		<z-grid columns="minmax(0, 1fr)" large-columns={hasAside ? 'minmax(0, 1fr) 20rem' : undefined} gap="4" aligns-y="start">
			{#if hasTracks}
				<TrackList title="Tracks" action={uploadAction} tracks={props.tracks} pageArtistSlug={props.artist.slug} onMove={props.isOwner ? moveTrack : undefined} />
			{:else}
				<Panel title="Tracks" action={uploadAction}>
					{#if props.isOwner}
						<z-empty-state heading="Upload your first track" description="You get a link anyone can listen to. No account needed.">
							<Icon slot="icon" name="music-notes" />
						</z-empty-state>
					{:else}
						<z-empty-state heading="No tracks yet" description={`New music from ${props.artist.name} shows up here.`}>
							<Icon slot="icon" name="music-notes" />
						</z-empty-state>
					{/if}
				</Panel>
			{/if}
			{#if hasAside}
				<z-column gap="4">
					{#if hasOwnPlaylists}
						<PlaylistList title="Playlists" playlists={ownPlaylists} action={playlistAction} />
					{:else if props.isOwner}
						<Panel title="Playlists" action={playlistAction}>
							<z-empty-state heading="Make your first playlist" description="Group your tracks, or songs you like from other artists.">
								<Icon slot="icon" name="playlist" />
							</z-empty-state>
						</Panel>
					{/if}
					{#if hasPicks}
						<PlaylistList title="Picks" playlists={picks} />
					{/if}
				</z-column>
			{/if}
		</z-grid>
	</z-column>
</Page>
