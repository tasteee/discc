<script lang="ts">
	import ActionMenu from '../parts/ActionMenu.svelte'
	import type { CatalogTrackT } from '../data/types'
	import { toggleSave } from '../data/viewer.svelte'
	import { navigate } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'
	import { openAddToPlaylist } from './owner-dialogs.svelte'
	import { shareLink } from './share-link'

	type GuestTrackMenuPropsT = {
		track: CatalogTrackT
	}

	// The "⋯" on another artist's saved song.
	const props: GuestTrackMenuPropsT = $props()

	const artistLabel = $derived(`Go to ${props.track.artist}`)
	const menuLabel = $derived(`Actions for ${props.track.title}`)
	const handleAddToPlaylist = () => openAddToPlaylist(props.track)
	const handleShare = () => shareLink(props.track.href ?? '', props.track.title)
	const handleArtist = () => navigate(buildArtistPath(props.track.artistSlug))
	const handleUnsave = () => toggleSave(props.track.id)
</script>

<ActionMenu label={menuLabel} actions={[
	{ label: 'Add to playlist', run: handleAddToPlaylist },
	{ label: 'Share', run: handleShare },
	{ label: artistLabel, run: handleArtist },
	{ label: 'Remove from saved', run: handleUnsave }
]} />
