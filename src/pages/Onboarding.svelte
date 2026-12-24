<script lang="ts">
	import { createArtist } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import { readValue } from '../parts/read-value'
	import { buildSlug } from '../routing/routes'
	import Page from '../shell/Page.svelte'

	let name = $state('')
	let slug = $state('')
	let hasEditedSlug = $state(false)
	let isSaving = $state(false)
	let failureReason = $state('')

	// The link follows the name until it's edited by hand.
	const shownSlug = $derived(hasEditedSlug ? slug : buildSlug(name))
	const hasFailure = $derived(failureReason !== '')

	const failureMessages: Record<string, string> = {
		'slug-taken': 'That link is taken. Try another.',
		'slug-too-short': 'The link needs at least 2 letters or numbers.',
		'name-required': 'Add your artist name.'
	}

	const failureMessage = $derived(failureMessages[failureReason] ?? 'Something went wrong. Try again.')
	const slugPreview = $derived(shownSlug || 'your-name')
	const slugHelp = $derived(`Your page: ${window.location.host}/${slugPreview}`)

	const handleNameInput = (event: Event) => {
		name = readValue(event)
	}

	const handleSlugInput = (event: Event) => {
		hasEditedSlug = true
		slug = buildSlug(readValue(event))
	}

	const handleSubmit = async (event: SubmitEvent) => {
		event.preventDefault()
		isSaving = true
		failureReason = ''

		try {
			await createArtist(name, shownSlug)
		} catch (createError) {
			failureReason = getErrorReason(createError)
		} finally {
			isSaving = false
		}
	}
</script>

<Page title="Set up your page" size="28rem">
	<form onsubmit={handleSubmit}>
		<z-column gap="6">
			<z-column gap="2">
				<z-heading tag="h1" size="xxl">Set up your page</z-heading>
				<z-text color="muted">Pick the name listeners see and the link you'll share.</z-text>
			</z-column>
			<z-field label="Artist name">
				<z-input size="lg" is-required placeholder="tasteink" value={name} oninput={handleNameInput}></z-input>
			</z-field>
			<z-field label="Your link" description={slugHelp}>
				<z-input size="lg" is-required value={shownSlug} oninput={handleSlugInput}></z-input>
			</z-field>
			{#if hasFailure}
				<z-alert tone="danger">{failureMessage}</z-alert>
			{/if}
			<z-button type="submit" size="lg" is-full-width is-loading={isSaving}>Create my page</z-button>
		</z-column>
	</form>
</Page>
