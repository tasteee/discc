<script lang="ts">
	import ActionMenu from '../parts/ActionMenu.svelte'
	import type { CatalogTrackT } from '../data/types'
	import { openAddToPlaylist, openDeleteTrack, openEditTrack } from './owner-dialogs.svelte'
	import { shareLink } from './share-link'

	type OwnTrackMenuPropsT = {
		track: CatalogTrackT
	}

	// The "⋯" on the artist's own tracks.
	const props: OwnTrackMenuPropsT = $props()

	const handleEdit = () => openEditTrack(props.track)
	const handleAddToPlaylist = () => openAddToPlaylist(props.track)
	const handleShare = () => shareLink(props.track.href ?? '', props.track.title)
	const handleDelete = () => openDeleteTrack(props.track)
	const menuLabel = $derived(`Actions for ${props.track.title}`)
</script>

<ActionMenu label={menuLabel} actions={[
	{ label: 'Edit details', run: handleEdit },
	{ label: 'Add to playlist', run: handleAddToPlaylist },
	{ label: 'Share', run: handleShare },
	{ label: 'Delete', run: handleDelete, isDanger: true }
]} />
