<script lang="ts">
	import { addPlaylist, buildOwnPlaylistPath, setPlaylistTracks } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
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
	const handleCreate = async () => {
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

<z-dialog is-open={props.open} heading="New playlist" onclose={props.onClose}>
	<z-field label="Name">
		<z-input value={name} placeholder="late night drafts" oninput={handleNameInput}></z-input>
	</z-field>
	{#if hasFailure}
		<z-text size="sm" color="danger">{failure}</z-text>
	{/if}
	<z-button slot="footer" kind="soft" onclick={props.onClose}>Cancel</z-button>
	<z-button slot="footer" is-loading={isCreating} is-disabled={!hasName} onclick={handleCreate}>Create</z-button>
</z-dialog>
