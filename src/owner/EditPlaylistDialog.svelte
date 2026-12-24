<script lang="ts">
	import { updatePlaylist } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import type { PlaylistT, VisibilityT } from '../data/types'
	import { readSelection, readValue } from '../parts/read-value'
	import CroppedImagePicker from './CroppedImagePicker.svelte'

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

	const visibilityHelp: Record<VisibilityT, string> = {
		public: 'Shows on your page.',
		unlisted: 'Works by link only. Hidden from your page.',
		private: 'Only you can see it.'
	}

	const shownHelp = $derived(visibilityHelp[visibility])

	const handleNameInput = (event: Event) => {
		name = readValue(event)
	}

	const handleDescriptionInput = (event: Event) => {
		description = readValue(event, 1000)
	}

	const handleVisibilityChange = (event: Event) => {
		visibility = readSelection(event) as VisibilityT
	}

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

<z-dialog size="lg" is-open={isOpen} heading="Edit playlist" onclose={(event) => { if (event.target === event.currentTarget) props.onClose() }}>
	<z-column gap="5">
		<div class="edit-track">
			<z-field label="Cover">
				<CroppedImagePicker
					label="Add cover"
					cropHeading="Crop cover"
					src={coverSource}
					aspect={1}
					shape="rect"
					outputWidth={1400}
					hasPending={hasPendingCover}
					onUploaded={handleCoverUploaded}
					onBusyChange={handleCoverBusy}
					onFailure={handleCoverFailure}
				/>
			</z-field>
			<z-column gap="4">
				<z-field label="Name" description="Renaming keeps the old link working.">
					<z-input value={name} oninput={handleNameInput}></z-input>
				</z-field>
				<z-field label="Description">
					<z-textarea is-auto-resize value={description} oninput={handleDescriptionInput}></z-textarea>
				</z-field>
			</z-column>
		</div>
		<z-field label="Who can listen" description={shownHelp}>
			<z-toggle-button-group value={[visibility]} onchange={handleVisibilityChange}>
				<z-toggle-button-group-item value="public">Public</z-toggle-button-group-item>
				<z-toggle-button-group-item value="unlisted">Unlisted</z-toggle-button-group-item>
				<z-toggle-button-group-item value="private">Private</z-toggle-button-group-item>
			</z-toggle-button-group>
		</z-field>
		{#if hasFailure}
			<z-text size="sm" color="danger">{failure}</z-text>
		{/if}
	</z-column>
	<z-button slot="footer" kind="ghost" tone="danger" onclick={handleDelete}>Delete</z-button>
	<z-button slot="footer" kind="soft" onclick={props.onClose}>Cancel</z-button>
	<z-button slot="footer" is-loading={isSaving} is-disabled={isBusy} onclick={handleSave}>Save</z-button>
</z-dialog>
