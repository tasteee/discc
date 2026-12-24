<script lang="ts">
	import Dialog from '../parts/Dialog.svelte'
	import Icon from '../parts/Icon.svelte'
	import { toaster } from '@tasteee/zest/z-toaster'
	import { studio, updateArtist } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import { readValue } from '../parts/read-value'
	import { buildArtistPath, buildSlug } from '../routing/routes'
	import CroppedImagePicker from './CroppedImagePicker.svelte'

	type EditProfileDialogPropsT = {
		open: boolean
		onClose: () => void
	}

	type LinkRowT = {
		id: string
		label: string
		url: string
	}

	const props: EditProfileDialogPropsT = $props()
	const maxLinks = 6
	let name = $state('')
	let slug = $state('')
	let bio = $state('')
	let links = $state<LinkRowT[]>([])
	let avatarKey = $state<string | undefined>(undefined)
	let headerKey = $state<string | undefined>(undefined)
	let isSaving = $state(false)
	let failure = $state('')

	const toLinkRow = (link: { label: string; url: string }): LinkRowT => ({ id: crypto.randomUUID(), label: link.label, url: link.url })

	// Opening starts the form from the saved profile.
	$effect(() => {
		const artist = studio.artist
		if (!props.open || !artist) return
		name = artist.name
		slug = artist.slug
		bio = artist.bio
		links = artist.links.map(toLinkRow)
		avatarKey = undefined
		headerKey = undefined
		failure = ''
	})

	const avatarSource = $derived(studio.artist?.avatarUrl ?? '')
	const headerSource = $derived(studio.artist?.headerUrl ?? '')
	const publicPath = $derived(buildArtistPath(slug || 'your-name'))
	const linkHelp = $derived(`Your page: ${window.location.host}${publicPath}`)
	const canAddLink = $derived(links.length < maxLinks)
	const hasFailure = $derived(failure !== '')

	const failureMessages: Record<string, string> = {
		'slug-taken': 'That link is taken. Try another.',
		'slug-too-short': 'The link needs at least 2 letters or numbers.'
	}

	const handleNameInput = (event: Event) => {
		name = readValue(event)
	}

	const handleSlugInput = (event: Event) => {
		slug = buildSlug(readValue(event))
	}

	const handleBioInput = (event: Event) => {
		bio = readValue(event, 160)
	}

	const updateLink = (linkId: string, field: 'label' | 'url', event: Event) => {
		const link = links.find((entry) => entry.id === linkId)
		if (link) link[field] = readValue(event)
	}

	const addLink = () => {
		links = [...links, { id: crypto.randomUUID(), label: '', url: 'https://' }]
	}

	const removeLink = (linkId: string) => {
		links = links.filter((link) => link.id !== linkId)
	}

	// Both pictures are cropped before they upload: the
	// avatar square, the header wide.
	let busyImageCount = $state(0)
	const isUploadingImage = $derived(busyImageCount > 0)
	const hasPendingAvatar = $derived(avatarKey !== undefined)
	const hasPendingHeader = $derived(headerKey !== undefined)

	const handleImageBusy = (isBusy: boolean) => {
		const change = isBusy ? 1 : -1
		busyImageCount = Math.max(0, busyImageCount + change)
	}

	const handleImageFailure = (message: string) => toaster.show(message)
	const handleAvatarUploaded = (key: string) => (avatarKey = key)
	const handleHeaderUploaded = (key: string) => (headerKey = key)

	const handleSave = async () => {
		isSaving = true
		failure = ''
		const savedLinks = links.map((link) => ({ label: link.label, url: link.url }))

		try {
			await updateArtist({ name, slug, bio, links: savedLinks, avatarKey, headerKey })
			props.onClose()
			toaster.show('Profile saved')
		} catch (saveError) {
			const reason = getErrorReason(saveError)
			failure = failureMessages[reason] ?? `Couldn't save (${reason}).`
		} finally {
			isSaving = false
		}
	}
</script>

{#snippet footer()}
	<z-button kind="soft" onclick={props.onClose}>Cancel</z-button>
	<z-button is-loading={isSaving} is-disabled={isUploadingImage} onclick={handleSave}>Save</z-button>
{/snippet}

<Dialog size="lg" isOpen={props.open} heading="Edit profile" onClose={props.onClose} {footer}>
	<z-column gap="5">
		<z-grid columns="1fr" small-columns="auto minmax(0, 1fr)" gap="5">
			<z-column>
				<CroppedImagePicker
					label="Avatar"
					cropHeading="Crop avatar"
					src={avatarSource}
					aspect={1}
					width="96px"
					shape="rect"
					outputWidth={800}
					hasPending={hasPendingAvatar}
					onUploaded={handleAvatarUploaded}
					onBusyChange={handleImageBusy}
					onFailure={handleImageFailure}
				/>
			</z-column>
			<z-column gap="4">
				<z-field label="Artist name">
					<z-input value={name} oninput={handleNameInput}></z-input>
				</z-field>
				<z-field label="Link" description={linkHelp}>
					<z-input value={slug} oninput={handleSlugInput}></z-input>
				</z-field>
			</z-column>
		</z-grid>
		<CroppedImagePicker
			label="Header"
			description="A wide image, at least 1600 × 400."
			cropHeading="Crop header"
			src={headerSource}
			aspect={4}
			ratio="4/1"
			width="24rem"
			shape="rect"
			outputWidth={2400}
			hasPending={hasPendingHeader}
			onUploaded={handleHeaderUploaded}
			onBusyChange={handleImageBusy}
			onFailure={handleImageFailure}
		/>
		<z-field label="Bio">
			<z-textarea is-auto-resize value={bio} placeholder="A line or two about your music." oninput={handleBioInput}></z-textarea>
		</z-field>
		<z-fieldset legend="Links">
			{#each links as link (link.id)}
				<z-grid columns="minmax(0, 1fr) minmax(0, 2fr) auto" gap="2" aligns-y="center">
					<z-input value={link.label} placeholder="Instagram" aria-label="Link name" oninput={(event: Event) => updateLink(link.id, 'label', event)}></z-input>
					<z-input value={link.url} type="url" aria-label="Link address" oninput={(event: Event) => updateLink(link.id, 'url', event)}></z-input>
					<z-button kind="ghost" is-icon size="sm" aria-label={`Remove link ${link.label}`} onclick={() => removeLink(link.id)}>
						<Icon name="x" size="sm" />
					</z-button>
				</z-grid>
			{/each}
			{#if canAddLink}
				<z-row>
					<z-button size="sm" kind="soft" onclick={addLink}>
						<Icon slot="start" name="plus" size="sm" />
						Add link
					</z-button>
				</z-row>
			{/if}
		</z-fieldset>
		{#if hasFailure}
			<z-alert tone="danger">{failure}</z-alert>
		{/if}
	</z-column>
</Dialog>
