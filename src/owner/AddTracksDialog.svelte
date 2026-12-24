<script lang="ts">
	import { listPickableGuestTracks, studio } from '../data/studio.svelte'
	import type { CatalogTrackT } from '../data/types'

	import { formatTrackCount } from '../parts/format-count'
	import Dialog from '../parts/Dialog.svelte'

	type AddTracksDialogPropsT = {
		open: boolean
		chosenIds: string[]
		onSave: (trackIds: string[]) => void
		onClose: () => void
	}

	const props: AddTracksDialogPropsT = $props()
	let picked = $state<string[]>([])

	// Opening starts from the playlist's current tracks.
	$effect(() => {
		if (props.open) picked = [...props.chosenIds]
	})

	// Other artists' songs come from Save. Each keeps its
	// artist's name so the credit is always clear.
	const guestTracks = $derived(listPickableGuestTracks())
	const groups = $derived([
		{ heading: 'Your tracks', tracks: studio.tracks },
		{ heading: 'Saved', tracks: guestTracks }
	].filter((group) => group.tracks.length > 0))
	const hasAnyTracks = $derived(groups.length > 0)
	const pickedCount = $derived(picked.length)
	const saveLabel = $derived(`Save ${formatTrackCount(pickedCount)}`)

	const checkIsPicked = (track: CatalogTrackT) => picked.includes(track.id)

	// New picks go to the end; the playlist keeps its order.
	const togglePick = (track: CatalogTrackT) => {
		const isPicked = checkIsPicked(track)
		const withoutTrack = picked.filter((id) => id !== track.id)
		const withTrack = [...picked, track.id]
		picked = isPicked ? withoutTrack : withTrack
	}

	// Someone else's track always carries their name.
	const describeTrack = (track: CatalogTrackT) => {
		const isOwn = track.artistSlug === studio.artist?.slug
		return isOwn ? track.title : `${track.title} by ${track.artist}`
	}

	const handleSave = () => props.onSave(picked)
</script>

{#snippet footer()}
	<z-button kind="soft" onclick={props.onClose}>Cancel</z-button>
	<z-button is-disabled={!hasAnyTracks} onclick={handleSave}>{saveLabel}</z-button>
{/snippet}

<Dialog isOpen={props.open} heading="Choose tracks" onClose={props.onClose} {footer}>
	{#if hasAnyTracks}
		<z-column gap="6">
			{#each groups as group (group.heading)}
				<z-column gap="3">
					<z-text tag="h3" size="sm" weight={500} color="muted">{group.heading}</z-text>
					{#each group.tracks as track (track.id)}
						<z-checkbox is-checked={checkIsPicked(track)} onchange={() => togglePick(track)}>{describeTrack(track)}</z-checkbox>
					{/each}
				</z-column>
			{/each}
		</z-column>
	{:else}
		<z-text color="muted">Upload a track or save another artist's, then add it here.</z-text>
	{/if}
</Dialog>
