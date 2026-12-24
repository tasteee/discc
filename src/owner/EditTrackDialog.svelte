<script lang="ts">
	import { updateTrack } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import type { CatalogTrackT, VisibilityT } from '../data/types'
	import Dialog from '../parts/Dialog.svelte'
	import { readValue } from '../parts/read-value'
	import CroppedImagePicker from './CroppedImagePicker.svelte'
	import VisibilityField from './VisibilityField.svelte'

	type EditTrackDialogPropsT = {
		track: CatalogTrackT | undefined
		onClose: () => void
		onDelete: (track: CatalogTrackT) => void
	}

	const props: EditTrackDialogPropsT = $props()

	let title = $state('')
	let genre = $state('')
	let description = $state('')
	let visibility = $state<VisibilityT>('public')
	let artworkKey = $state<string | undefined>(undefined)
	let isUploadingArtwork = $state(false)
	let isSaving = $state(false)
	let failure = $state('')

	// A new track fills the form with its current details.
	$effect(() => {
		const track = props.track
		if (!track) return
		title = track.title
		genre = track.genre
		description = track.description
		visibility = track.visibility
		artworkKey = undefined
		failure = ''
	})

	const isOpen = $derived(props.track !== undefined)
	const artworkSource = $derived(props.track?.artwork ?? '')
	const hasFailure = $derived(failure !== '')
	const isBusy = $derived(isSaving || isUploadingArtwork)

	const handleTitleInput = (event: Event) => {
		title = readValue(event)
	}

	const handleGenreInput = (event: Event) => {
		genre = readValue(event)
	}

	const handleDescriptionInput = (event: Event) => {
		description = readValue(event, 1000)
	}

	const handleVisibilityChange = (next: VisibilityT) => (visibility = next)

	// Artwork is cropped square and uploads right away,
	// so Save is quick.
	const handleArtworkUploaded = (key: string) => (artworkKey = key)
	const handleArtworkBusy = (isBusy: boolean) => (isUploadingArtwork = isBusy)
	const handleArtworkFailure = (message: string) => (failure = message)
	const hasPendingArtwork = $derived(artworkKey !== undefined)

	const handleSave = async () => {
		const track = props.track
		if (!track) return
		isSaving = true
		failure = ''

		try {
			await updateTrack(track.id, { title, genre, description, visibility, artworkKey })
			props.onClose()
		} catch (saveError) {
			failure = `Couldn't save (${getErrorReason(saveError)}).`
		} finally {
			isSaving = false
		}
	}

	const handleDelete = () => {
		const track = props.track
		if (track) props.onDelete(track)
	}
</script>

{#snippet footer()}
	<z-button kind="ghost" tone="danger" onclick={handleDelete}>Delete</z-button>
	<z-spacer can-grow></z-spacer>
	<z-button kind="soft" onclick={props.onClose}>Cancel</z-button>
	<z-button is-loading={isSaving} is-disabled={isBusy} onclick={handleSave}>Save</z-button>
{/snippet}

<Dialog size="lg" {isOpen} heading="Edit track" onClose={props.onClose} {footer}>
	<z-column gap="5">
		<z-grid columns="1fr" small-columns="auto minmax(0, 1fr)" gap="5">
			<z-column>
				<CroppedImagePicker
					label="Artwork"
					cropHeading="Crop artwork"
					src={artworkSource}
					aspect={1}
					width="128px"
					shape="rect"
					outputWidth={1400}
					hasPending={hasPendingArtwork}
					onUploaded={handleArtworkUploaded}
					onBusyChange={handleArtworkBusy}
					onFailure={handleArtworkFailure}
				/>
			</z-column>
			<z-column gap="4">
				<z-field label="Title">
					<z-input value={title} oninput={handleTitleInput}></z-input>
				</z-field>
				<z-field label="Genre">
					<z-input value={genre} placeholder="Dark pop" oninput={handleGenreInput}></z-input>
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
