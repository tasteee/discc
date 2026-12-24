<script lang="ts">
	import { checkIsOwnSlug } from '../data/studio.svelte'
	import type { CatalogTrackT } from '../data/types'
	import { checkIsSaved, toggleSave } from '../data/viewer.svelte'
	import { openAddToPlaylist, openDeleteTrack, openEditTrack } from '../owner/owner-dialogs.svelte'
	import { router, navigate } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'
	import { buildTrackShare, openShare } from '../share/share.svelte'
	import ActionMenu from './ActionMenu.svelte'
	import type { ActionT } from './ActionMenu.svelte'

	type TrackMenuPropsT = {
		track: CatalogTrackT
		size?: 'sm' | 'md'
		// What only this list can do, like "Move up".
		listActions?: ActionT[]
	}

	// The "⋯" on every track, everywhere, for a signed-in
	// artist: the same actions in the same order.
	const props: TrackMenuPropsT = $props()

	const isOwn = $derived(checkIsOwnSlug(props.track.artistSlug))
	const isPrivate = $derived(props.track.visibility === 'private')
	const isPublic = $derived(props.track.visibility === 'public')
	const isOnArtistPage = $derived(router.route.kind === 'artist')
	const saveLabel = $derived(checkIsSaved(props.track.id) ? 'Remove from saved' : 'Save')

	const actions = $derived.by(() => {
		const track = props.track
		const result: ActionT[] = []
		if (isOwn) result.push({ label: 'Edit details', run: () => openEditTrack(track) })
		if (!isOwn && isPublic) result.push({ label: saveLabel, run: () => toggleSave(track.id) })
		if (isOwn || isPublic) result.push({ label: 'Add to playlist', run: () => openAddToPlaylist(track) })
		if (!isPrivate) result.push({ label: 'Share', run: () => openShare(buildTrackShare(track)) })
		if (!isOwn && !isOnArtistPage) result.push({ label: `Go to ${track.artist}`, run: () => navigate(buildArtistPath(track.artistSlug)) })
		result.push(...(props.listActions ?? []))
		if (isOwn) result.push({ label: 'Delete track', run: () => openDeleteTrack(track), isDanger: true })
		return result
	})
</script>

<ActionMenu label={`Actions for ${props.track.title}`} size={props.size} {actions} />
