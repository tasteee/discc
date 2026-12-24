<script lang="ts">
	import { updateTrack } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import type { CatalogTrackT, VisibilityT } from '../data/types'
	import { readSelection, readValue } from '../parts/read-value'
	import CroppedImagePicker from './CroppedImagePicker.svelte'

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

	const visibilityHelp: Record<VisibilityT, string> = {
		public: 'Shows on your profile.',
		unlisted: 'Works by link only. Hidden from your profile.',
		private: 'Only you can see it.'
	}

	const shownHelp = $derived(visibilityHelp[visibility])

	const handleTitleInput = (event: Event) => {
		title = readValue(event)
	}

	const handleGenreInput = (event: Event) => {
		genre = readValue(event)
	}

	const handleDescriptionInput = (event: Event) => {
		description = readValue(event, 1000)
	}

	const handleVisibilityChange = (event: Event) => {
		visibility = readSelection(event) as VisibilityT
	}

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

<z-dialog size="lg" is-open={isOpen} heading="Edit track" onclose={(event) => { if (event.target === event.currentTarget) props.onClose() }}>
	<z-column gap="5">
	<div class="edit-track">
		<z-field label="Artwork" description="Square, 1400 px or more.">
			<CroppedImagePicker
				label="Add artwork"
				cropHeading="Crop artwork"
				src={artworkSource}
				aspect={1}
				shape="rect"
				outputWidth={1400}
				hasPending={hasPendingArtwork}
				onUploaded={handleArtworkUploaded}
				onBusyChange={handleArtworkBusy}
				onFailure={handleArtworkFailure}
			/>
		</z-field>
		<z-column gap="4">
			<z-field label="Title">
				<z-input value={title} oninput={handleTitleInput}></z-input>
			</z-field>
			<z-field label="Genre">
				<z-input value={genre} placeholder="Dark pop" oninput={handleGenreInput}></z-input>
			</z-field>
		</z-column>
	</div>
	<z-field label="Description">
		<z-textarea is-auto-resize value={description} oninput={handleDescriptionInput}></z-textarea>
	</z-field>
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
