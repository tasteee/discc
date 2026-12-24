<script lang="ts">
	import { addPlaylist, buildOwnPlaylistPath, setPlaylistTracks } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import Dialog from '../parts/Dialog.svelte'
	import { readValue } from '../parts/read-value'
	import { navigate } from '../routing/router.svelte'

	type NewPlaylistDialogPropsT = {
		open: boolean
		trackId: string
		onClose: () => void
	}

	const props: NewPlaylistDialogPropsT = $props()
	let name = $state('')
	let isCreating = $state(false)
	let failure = $state('')

	const hasFailure = $derived(failure !== '')
	const hasName = $derived(name.trim() !== '')
	const hasStartingTrack = $derived(props.trackId !== '')

	const handleNameInput = (event: Event) => {
		name = readValue(event)
	}

	// Opened from a track's "Add to playlist", the new
	// playlist starts with that track.
	const handleCreate = async (event?: Event) => {
		event?.preventDefault()
		if (!hasName || isCreating) return
		isCreating = true
		failure = ''

		try {
			const playlist = await addPlaylist({ name })
			if (hasStartingTrack) await setPlaylistTracks(playlist.id, [props.trackId])
			name = ''
			props.onClose()
			navigate(buildOwnPlaylistPath(playlist.id))
		} catch (createError) {
			failure = `Couldn't create it (${getErrorReason(createError)}).`
		} finally {
			isCreating = false
		}
	}
</script>

{#snippet footer()}
	<z-button kind="soft" onclick={props.onClose}>Cancel</z-button>
	<z-button is-loading={isCreating} is-disabled={!hasName} onclick={handleCreate}>Create</z-button>
{/snippet}

<Dialog size="sm" isOpen={props.open} heading="New playlist" onClose={props.onClose} {footer}>
	<form onsubmit={handleCreate}>
		<z-column gap="4">
			<z-field label="Name">
				<z-input value={name} placeholder="late night drafts" oninput={handleNameInput}></z-input>
			</z-field>
			{#if hasFailure}
				<z-alert tone="danger">{failure}</z-alert>
			{/if}
		</z-column>
	</form>
</Dialog>
