<script lang="ts">
	import ActionMenu from '../parts/ActionMenu.svelte'
	import Icon from '../parts/Icon.svelte'
	import PlayButton from '../media/PlayButton.svelte'
	import TrackRow from '../media/TrackRow.svelte'
	import { moveTrack, signOutOfStudio, studio } from '../data/studio.svelte'
	import type { ArtistT, PlaylistT } from '../data/types'
	import { formatPlaylistCount, formatTrackCount } from '../parts/format-count'
	import { readSelection } from '../parts/read-value'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { navigate } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'
	import PlaylistShelf from '../parts/PlaylistShelf.svelte'
	import { openNewPlaylist, openProfile, openUpload } from './owner-dialogs.svelte'
	import OwnTrackMenu from './OwnTrackMenu.svelte'
	import { shareLink } from './share-link'
	import ReorderHandle from './ReorderHandle.svelte'
	import { readSort } from './read-sort'
	import VisibilityBadge from './VisibilityBadge.svelte'

	type OwnArtistViewPropsT = {
		artist: ArtistT
	}

	type TabT = 'tracks' | 'playlists'

	// The artist's own page. It looks like the public one,
	// with controls only they see: upload, edit, reorder,
	// and every track's "⋯".
	const props: OwnArtistViewPropsT = $props()
	let selectedTab = $state<TabT>('tracks')

	const isTracksTab = $derived(selectedTab === 'tracks')
	const hasTracks = $derived(studio.tracks.length > 0)
	const trackCountLabel = $derived(formatTrackCount(studio.tracks.length))
	const playlistCountLabel = $derived(formatPlaylistCount(studio.playlists.length))
	const countLabel = $derived(isTracksTab ? trackCountLabel : playlistCountLabel)
	const pagePath = $derived(buildArtistPath(props.artist.slug))
	const hasBio = $derived(props.artist.bio !== '')

	const handleTabChange = (event: Event) => {
		selectedTab = readSelection(event) as TabT
	}

	const handleReorder = (event: Parameters<typeof readSort>[0]) => {
		const { oldIndex, newIndex } = readSort(event)
		moveTrack(oldIndex, newIndex)
	}

	const handleShare = () => shareLink(pagePath, props.artist.name)
	const handleNewPlaylist = () => openNewPlaylist()

	const handleSignOut = async () => {
		await signOutOfStudio()
		navigate('/')
	}

	// A playlist with any song that isn't yours is one of
	// your picks. Worked out here so it updates the moment
	// a song is added.
	const ownTrackIds = $derived(new Set(studio.tracks.map((track) => track.id)))

	const markGuests = (playlist: PlaylistT): PlaylistT => {
		const hasGuests = playlist.trackIds.some((trackId) => !ownTrackIds.has(trackId))
		return { ...playlist, hasGuests }
	}

	const shelfPlaylists = $derived(studio.playlists.map(markGuests))
</script>

<div class="app-page">
	<SiteHeader />
	<div class="profile-header">
		<z-image src={props.artist.headerUrl} alt="" ratio="4 / 1" radius="lg" is-eager></z-image>
	</div>
	<div class="profile-layout">
		<div class="profile-intro">
			<span class="profile-avatar-ring">
				<z-avatar size="lg" name={props.artist.name} src={props.artist.avatarUrl}></z-avatar>
			</span>
			<z-heading tag="h1" size="xxl">{props.artist.name}</z-heading>
			{#if hasBio}
				<z-text>{props.artist.bio}</z-text>
			{:else}
				<z-text color="muted">Add a line about your music in Edit profile.</z-text>
			{/if}
			<div class="profile-links">
				{#each props.artist.links as link (link.url)}
					<a class="profile-link" href={link.url} target="_blank" rel="noopener noreferrer">
						<Icon name="link" size="sm" />
						{link.label}
					</a>
				{/each}
			</div>
			<div class="profile-actions">
				<PlayButton queue={studio.tracks} />
				<z-button kind="soft" onclick={openProfile}>Edit profile</z-button>
				<z-button kind="soft" is-icon class="round-button" aria-label="Share" onclick={handleShare}>
					<Icon name="share-fat" />
				</z-button>
				<ActionMenu label="More" actions={[
					{ label: 'Sign out', run: handleSignOut }
				]} />
			</div>
		</div>
		<div class="profile-body">
			<div class="manage-row isNoWrap">
				<z-toggle-button-group value={[selectedTab]} onchange={handleTabChange}>
					<z-toggle-button-group-item value="tracks">Tracks</z-toggle-button-group-item>
					<z-toggle-button-group-item value="playlists">Playlists</z-toggle-button-group-item>
				</z-toggle-button-group>
				<span class="numeric muted">{countLabel}</span>
				<span class="studio-toolbar-spacer"></span>
				{#if isTracksTab}
					<z-button is-icon class="round-button" aria-label="Upload tracks" onclick={openUpload}>
						<Icon name="upload-simple" />
					</z-button>
				{:else}
					<z-button is-icon class="round-button" aria-label="New playlist" onclick={handleNewPlaylist}>
						<Icon name="plus" />
					</z-button>
				{/if}
			</div>

			{#if isTracksTab}
				{#if hasTracks}
					<z-sortable class="track-list" aria-label="Your tracks" gap="0" handle=".drag-handle" onsort={handleReorder}>
						{#each studio.tracks as track, index (track.id)}
							<TrackRow {track} queue={studio.tracks}>
								<span class="row-action">
									<ReorderHandle title={track.title} {index} count={studio.tracks.length} onMove={moveTrack} />
									<VisibilityBadge visibility={track.visibility} />
									<OwnTrackMenu {track} />
								</span>
							</TrackRow>
						{/each}
					</z-sortable>
					<z-text size="sm" color="muted">Drag to reorder. Listeners see public tracks in this order.</z-text>
				{:else}
					<z-card class="studio-empty">
						<z-empty-state heading="Your first track">
							<span slot="icon"><Icon name="music-notes" /></span>
							Upload audio and get a link anyone can listen to. No account needed to listen.
							<z-button class="empty-action" onclick={openUpload}>Upload tracks</z-button>
						</z-empty-state>
					</z-card>
				{/if}
			{:else}
				<PlaylistShelf artistName={props.artist.name} playlists={shelfPlaylists} showVisibility>
					{#snippet newTile()}
						<button class="playlist-tile-new" type="button" onclick={handleNewPlaylist}>
							<Icon name="plus" />
							New playlist
						</button>
					{/snippet}
				</PlaylistShelf>
			{/if}
		</div>
	</div>
</div>
