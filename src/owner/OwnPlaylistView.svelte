<script lang="ts">
	import ActionMenu from '../parts/ActionMenu.svelte'
	import Icon from '../parts/Icon.svelte'
	import PlayButton from '../media/PlayButton.svelte'
	import TrackRow from '../media/TrackRow.svelte'
	import { toaster } from '@tasteee/zest/z-toaster'
	import { formatDuration } from '../parts/format-media'
	import { listPlaylistTracks, setPlaylistTracks } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import type { ArtistT, CatalogTrackT, PlaylistT } from '../data/types'
	import ArtistChip from '../parts/ArtistChip.svelte'
	import { formatTrackCount } from '../parts/format-count'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { buildPlaylistPath } from '../routing/routes'
	import { openDeletePlaylist, openEditPlaylist, openFillPlaylist } from './owner-dialogs.svelte'
	import { shareLink } from './share-link'
	import ReorderHandle from './ReorderHandle.svelte'
	import { readSort } from './read-sort'
	import VisibilityBadge from './VisibilityBadge.svelte'

	type OwnPlaylistViewPropsT = {
		artist: ArtistT
		playlist: PlaylistT
	}

	// The artist's own playlist: edit it, add songs, drag
	// to reorder, remove with the ×.
	const props: OwnPlaylistViewPropsT = $props()

	const tracks = $derived(listPlaylistTracks(props.playlist))
	const hasTracks = $derived(tracks.length > 0)
	const hasDescription = $derived(props.playlist.description !== '')
	const playlistPath = $derived(buildPlaylistPath(props.artist.slug, props.playlist.slug))

	const summary = $derived.by(() => {
		const durations = tracks.map((track) => track.duration ?? 0)
		const totalSeconds = durations.reduce((sum, seconds) => sum + seconds, 0)
		return `${formatTrackCount(tracks.length)} · ${formatDuration(totalSeconds)}`
	})

	const saveTrackIds = async (trackIds: string[]) => {
		try {
			await setPlaylistTracks(props.playlist.id, trackIds)
		} catch (saveError) {
			toaster.show(`Couldn't update tracks (${getErrorReason(saveError)}).`)
		}
	}

	const movePlaylistTrack = (oldIndex: number, newIndex: number) => {
		const ids = tracks.map((track) => track.id)
		const moved = ids.splice(oldIndex, 1)
		ids.splice(newIndex, 0, ...moved)
		saveTrackIds(ids)
	}

	const handleReorder = (event: Parameters<typeof readSort>[0]) => {
		const { oldIndex, newIndex } = readSort(event)
		movePlaylistTrack(oldIndex, newIndex)
	}

	const removeTrack = (track: CatalogTrackT) => {
		const ids = tracks.map((entry) => entry.id)
		const remaining = ids.filter((id) => id !== track.id)
		saveTrackIds(remaining)
	}

	const handleEdit = () => openEditPlaylist(props.playlist)
	const handleFill = () => openFillPlaylist(props.playlist)
	const handleDelete = () => openDeletePlaylist(props.playlist)
	const handleShare = () => shareLink(playlistPath, props.playlist.name)
	const buildRemoveLabel = (track: CatalogTrackT) => `Remove ${track.title}`
</script>

<div class="app-page">
	<SiteHeader />
	<div class="playlist-head">
		<z-image class="playlist-cover" src={props.playlist.coverUrl} alt="" radius="lg" is-eager></z-image>
		<div class="playlist-titles">
			<span class="section-label">Playlist</span>
			<z-heading tag="h1" size="xl">{props.playlist.name}</z-heading>
			<ArtistChip artist={props.artist} />
			<span class="playlist-tile-meta">
				<span class="numeric muted">{summary}</span>
				<VisibilityBadge visibility={props.playlist.visibility} />
			</span>
		</div>
	</div>
	{#if hasDescription}
		<z-text color="muted">{props.playlist.description}</z-text>
	{/if}
	<div class="manage-row">
		<PlayButton queue={tracks} />
		<z-button kind="soft" is-icon class="round-button" aria-label="Add songs" onclick={handleFill}>
			<Icon name="plus" />
		</z-button>
		<z-button kind="soft" is-icon class="round-button" aria-label="Edit playlist" onclick={handleEdit}>
			<Icon name="pencil-simple" />
		</z-button>
		<z-button kind="soft" is-icon class="round-button" aria-label="Share" onclick={handleShare}>
			<Icon name="share-fat" />
		</z-button>
		<ActionMenu label="More" actions={[
			{ label: 'Delete playlist', run: handleDelete, isDanger: true }
		]} />
	</div>
	{#if hasTracks}
		<z-sortable class="track-list" aria-label="Playlist order" gap="0" handle=".drag-handle" onsort={handleReorder}>
			{#each tracks as track, index (track.id)}
				<TrackRow {track} queue={tracks}>
					<span class="row-action">
						<ReorderHandle title={track.title} {index} count={tracks.length} onMove={movePlaylistTrack} />
						<z-button kind="ghost" is-icon class="round-button" size="sm" aria-label={buildRemoveLabel(track)} onclick={() => removeTrack(track)}>
							<Icon name="x" />
						</z-button>
					</span>
				</TrackRow>
			{/each}
		</z-sortable>
		<z-text size="sm" color="muted">Drag to reorder.</z-text>
	{:else}
		<z-card class="studio-empty">
			<z-empty-state heading="An empty playlist">
				<span slot="icon"><Icon name="list" /></span>
				Add your tracks, or songs you saved from other artists.
				<z-button class="empty-action" onclick={handleFill}>Add songs</z-button>
			</z-empty-state>
		</z-card>
	{/if}
</div>
