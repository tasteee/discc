<script lang="ts">
	import { checkIsOwnSlug } from '../data/studio.svelte'
	import type { CatalogTrackT } from '../data/types'
	import { openAddToPlaylist, openDeleteTrack, openEditTrack } from '../owner/owner-dialogs.svelte'
	import { navigate } from '../routing/router.svelte'
	import { buildTrackPath } from '../routing/routes'
	import { buildTrackShare, copyShareLink, openShare } from '../share/share.svelte'
	import ActionMenu from './ActionMenu.svelte'
	import type { ActionT } from './ActionMenu.svelte'

	type TrackMenuPropsT = {
		track: CatalogTrackT
		// What only this list can do, like "Move up".
		listActions?: ActionT[]
	}

	// The "⋯" on every row. Everyone can open and share a
	// track; its artist can change it too.
	const props: TrackMenuPropsT = $props()
	const isOwn = $derived(checkIsOwnSlug(props.track.artistSlug))
	const isPrivate = $derived(props.track.visibility === 'private')

	const actions = $derived.by(() => {
		const track = props.track
		const result: ActionT[] = [{ label: 'Go to track', run: () => navigate(buildTrackPath(track.artistSlug, track.slug)) }]
		if (!isPrivate) result.push({ label: 'Copy link', run: () => copyShareLink(buildTrackShare(track)) })
		if (!isPrivate) result.push({ label: 'Embed', run: () => openShare(buildTrackShare(track)) })
		if (isOwn) result.push({ label: 'Edit', run: () => openEditTrack(track) })
		if (isOwn) result.push({ label: 'Add to playlist', run: () => openAddToPlaylist(track) })
		result.push(...(props.listActions ?? []))
		if (isOwn) result.push({ label: 'Delete', run: () => openDeleteTrack(track), isDanger: true })
		return result
	})
</script>

<ActionMenu label={`More for ${props.track.title}`} {actions} />
