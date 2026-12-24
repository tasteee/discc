<script lang="ts">
	import { updatePlaylist } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import type { PlaylistT, VisibilityT } from '../data/types'
	import Dialog from '../parts/Dialog.svelte'
	import { readValue } from '../parts/read-value'
	import CroppedImagePicker from './CroppedImagePicker.svelte'
	import VisibilityField from './VisibilityField.svelte'

	type EditPlaylistDialogPropsT = {
		playlist: PlaylistT | undefined
		onClose: () => void
		onDelete: (playlist: PlaylistT) => void
	}

	const props: EditPlaylistDialogPropsT = $props()

	let name = $state('')
	let description = $state('')
	let visibility = $state<VisibilityT>('public')
	let coverKey = $state<string | undefined>(undefined)
	let isUploadingCover = $state(false)
	let isSaving = $state(false)
	let failure = $state('')

	// Opening fills the form from the playlist.
	$effect(() => {
		const playlist = props.playlist
		if (!playlist) return
		name = playlist.name
		description = playlist.description
		visibility = playlist.visibility
		coverKey = undefined
		failure = ''
	})

	const isOpen = $derived(props.playlist !== undefined)
	const coverSource = $derived(props.playlist?.coverUrl ?? '')
	const hasFailure = $derived(failure !== '')
	const isBusy = $derived(isSaving || isUploadingCover)

	const handleNameInput = (event: Event) => {
		name = readValue(event)
	}

	const handleDescriptionInput = (event: Event) => {
		description = readValue(event, 1000)
	}

	const handleVisibilityChange = (next: VisibilityT) => (visibility = next)

	// The cover is cropped square and uploads right away.
	const handleCoverUploaded = (key: string) => (coverKey = key)
	const handleCoverBusy = (isBusy: boolean) => (isUploadingCover = isBusy)
	const handleCoverFailure = (message: string) => (failure = message)
	const hasPendingCover = $derived(coverKey !== undefined)

	const handleSave = async () => {
		const playlist = props.playlist
		if (!playlist) return
		isSaving = true
		failure = ''

		try {
			await updatePlaylist(playlist.id, { name, description, visibility, coverKey })
			props.onClose()
		} catch (saveError) {
			failure = `Couldn't save (${getErrorReason(saveError)}).`
		} finally {
			isSaving = false
		}
	}

	const handleDelete = () => {
		const playlist = props.playlist
		if (playlist) props.onDelete(playlist)
	}
</script>

{#snippet footer()}
	<z-button kind="ghost" tone="danger" onclick={handleDelete}>Delete</z-button>
	<z-spacer can-grow></z-spacer>
	<z-button kind="soft" onclick={props.onClose}>Cancel</z-button>
	<z-button is-loading={isSaving} is-disabled={isBusy} onclick={handleSave}>Save</z-button>
{/snippet}

<Dialog size="lg" {isOpen} heading="Edit playlist" onClose={props.onClose} {footer}>
	<z-column gap="5">
		<z-grid columns="1fr" small-columns="auto minmax(0, 1fr)" gap="5">
			<z-column>
				<CroppedImagePicker
					label="Cover"
					cropHeading="Crop cover"
					src={coverSource}
					aspect={1}
					width="128px"
					shape="rect"
					outputWidth={1400}
					hasPending={hasPendingCover}
					onUploaded={handleCoverUploaded}
					onBusyChange={handleCoverBusy}
					onFailure={handleCoverFailure}
				/>
			</z-column>
			<z-column gap="4">
				<z-field label="Name" description="Renaming keeps the old link working.">
					<z-input value={name} oninput={handleNameInput}></z-input>
				</z-field>
				<z-field label="Description">
					<z-textarea is-auto-resize value={description} oninput={handleDescriptionInput}></z-textarea>
				</z-field>
			</z-column>
		</z-grid>
		<VisibilityField value={visibility} onChange={handleVisibilityChange} />
		{#if hasFailure}
			<z-alert tone="danger">{failure}</z-alert>
		{/if}
	</z-column>
</Dialog>
