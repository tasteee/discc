<script lang="ts">
	import { listPickableGuestTracks, studio } from '../data/studio.svelte'
	import type { CatalogTrackT } from '../data/types'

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
	const hasOwnTracks = $derived(studio.tracks.length > 0)
	const hasGuestTracks = $derived(guestTracks.length > 0)
	const hasAnyTracks = $derived(hasOwnTracks || hasGuestTracks)
	const pickedCount = $derived(picked.length)
	const saveLabel = $derived(`Save · ${pickedCount}`)

	const checkIsPicked = (track: CatalogTrackT) => picked.includes(track.id)

	// New picks go to the end; the playlist keeps its order.
	const togglePick = (track: CatalogTrackT) => {
		const isPicked = checkIsPicked(track)
		const withoutTrack = picked.filter((id) => id !== track.id)
		const withTrack = [...picked, track.id]
		picked = isPicked ? withoutTrack : withTrack
	}

	const handleSave = () => props.onSave(picked)
</script>

<z-dialog class="studio-dialog" is-open={props.open} heading="Tracks in this playlist" onclose={props.onClose}>
	{#if hasAnyTracks}
		<div class="pick-groups">
			{#if hasOwnTracks}
				<div class="pick-list">
					<span class="section-label">Your tracks</span>
					{#each studio.tracks as track (track.id)}
						<z-checkbox is-checked={checkIsPicked(track)} onchange={() => togglePick(track)}>{track.title}</z-checkbox>
					{/each}
				</div>
			{/if}
			{#if hasGuestTracks}
				<div class="pick-list">
					<span class="section-label">Saved</span>
					{#each guestTracks as track (track.id)}
						<z-checkbox is-checked={checkIsPicked(track)} onchange={() => togglePick(track)}>
							{track.title}
							<span class="pick-artist">{track.artist}</span>
						</z-checkbox>
					{/each}
				</div>
			{/if}
		</div>
	{:else}
		<z-text color="muted">Upload a track or save another artist's song, then add it here.</z-text>
	{/if}
	<z-button slot="footer" kind="soft" onclick={props.onClose}>Cancel</z-button>
	<z-button slot="footer" onclick={handleSave}>{saveLabel}</z-button>
</z-dialog>
