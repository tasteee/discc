<script lang="ts">
	import { toaster } from '@tasteee/zest/z-toaster'
	import { removePlaylist, removeTrack, setPlaylistTracks, studio } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import { navigate } from '../routing/router.svelte'
	import { buildArtistPath, buildPlaylistPath } from '../routing/routes'
	import AddToPlaylistDialog from './AddToPlaylistDialog.svelte'
	import AddTracksDialog from './AddTracksDialog.svelte'
	import EditPlaylistDialog from './EditPlaylistDialog.svelte'
	import EditProfileDialog from './EditProfileDialog.svelte'
	import EditTrackDialog from './EditTrackDialog.svelte'
	import NewPlaylistDialog from './NewPlaylistDialog.svelte'
	import * as dialogs from './owner-dialogs.svelte'
	import UploadDialog from './UploadDialog.svelte'

	// Every manage dialog, drawn once for the signed-in
	// artist. Pages open them through owner-dialogs.
	const openDialogs = dialogs.ownerDialogs
	let isDeleting = $state(false)

	const ownPagePath = $derived(buildArtistPath(studio.artist?.slug ?? ''))
	const isDeleteTrackOpen = $derived(openDialogs.deletingTrack !== undefined)
	const isDeletePlaylistOpen = $derived(openDialogs.deletingPlaylist !== undefined)
	const deleteTrackHeading = $derived(`Delete “${openDialogs.deletingTrack?.title ?? ''}”?`)
	const deletePlaylistHeading = $derived(`Delete “${openDialogs.deletingPlaylist?.name ?? ''}”?`)
	const isFillOpen = $derived(openDialogs.fillingPlaylist !== undefined)
	const fillChosenIds = $derived(openDialogs.fillingPlaylist?.trackIds ?? [])

	// Deleting the page you're on sends you back to your
	// own page.
	const leaveIfOnPath = (path: string) => {
		const isOnPath = window.location.pathname === path
		if (isOnPath) navigate(ownPagePath)
	}

	const confirmDeleteTrack = async () => {
		const track = openDialogs.deletingTrack
		if (!track) return
		isDeleting = true

		try {
			await removeTrack(track.id)
			dialogs.closeDeleteTrack()
			leaveIfOnPath(track.href ?? '')
			toaster.show(`Deleted ${track.title}`)
		} catch (deleteError) {
			toaster.show(`Couldn't delete (${getErrorReason(deleteError)}).`)
		} finally {
			isDeleting = false
		}
	}

	const confirmDeletePlaylist = async () => {
		const playlist = openDialogs.deletingPlaylist
		if (!playlist) return
		const playlistPath = buildPlaylistPath(playlist.artistSlug, playlist.slug)
		isDeleting = true

		try {
			await removePlaylist(playlist.id)
			dialogs.closeDeletePlaylist()
			leaveIfOnPath(playlistPath)
			toaster.show(`Deleted ${playlist.name}`)
		} catch (deleteError) {
			toaster.show(`Couldn't delete (${getErrorReason(deleteError)}).`)
		} finally {
			isDeleting = false
		}
	}

	const saveFilledTracks = async (trackIds: string[]) => {
		const playlist = openDialogs.fillingPlaylist
		dialogs.closeFillPlaylist()
		if (!playlist) return

		try {
			await setPlaylistTracks(playlist.id, trackIds)
		} catch (saveError) {
			toaster.show(`Couldn't update tracks (${getErrorReason(saveError)}).`)
		}
	}
</script>

<UploadDialog open={openDialogs.isUploadOpen} onClose={dialogs.closeUpload} />
<EditProfileDialog open={openDialogs.isProfileOpen} onClose={dialogs.closeProfile} />
<EditTrackDialog track={openDialogs.editingTrack} onClose={dialogs.closeEditTrack} onDelete={dialogs.openDeleteTrack} />
<AddToPlaylistDialog track={openDialogs.pickingPlaylistFor} onNewPlaylist={dialogs.openNewPlaylist} onClose={dialogs.closeAddToPlaylist} />
<NewPlaylistDialog open={openDialogs.isNewPlaylistOpen} trackId={openDialogs.newPlaylistTrackId} onClose={dialogs.closeNewPlaylist} />
<EditPlaylistDialog playlist={openDialogs.editingPlaylist} onClose={dialogs.closeEditPlaylist} onDelete={dialogs.openDeletePlaylist} />
<AddTracksDialog open={isFillOpen} chosenIds={fillChosenIds} onSave={saveFilledTracks} onClose={dialogs.closeFillPlaylist} />
<z-alert-dialog
	tone="danger"
	is-open={isDeleteTrackOpen}
	is-loading={isDeleting}
	heading={deleteTrackHeading}
	description="The track, its artwork, and its link go away for everyone. It also leaves any playlists. This can't be undone."
	confirm-label="Delete track"
	cancel-label="Keep it"
	onconfirm={confirmDeleteTrack}
	oncancel={dialogs.closeDeleteTrack}
></z-alert-dialog>
<z-alert-dialog
	tone="danger"
	is-open={isDeletePlaylistOpen}
	is-loading={isDeleting}
	heading={deletePlaylistHeading}
	description="The playlist and its link go away. Its tracks stay on your page."
	confirm-label="Delete playlist"
	cancel-label="Keep it"
	onconfirm={confirmDeletePlaylist}
	oncancel={dialogs.closeDeletePlaylist}
></z-alert-dialog>
