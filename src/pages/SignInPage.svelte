<script lang="ts">
	import { getErrorReason, requestSignInLink } from '../data/studio-api'
	import { readValue } from '../parts/read-value'
	import Page from '../shell/Page.svelte'

	type SignInStateT = 'idle' | 'sending' | 'sent' | 'failed'

	// One field, one button, then "check your inbox".
	const isExpiredLink = new URLSearchParams(window.location.search).has('expired')
	let email = $state('')
	let signInState = $state<SignInStateT>('idle')
	let devLink = $state('')
	let failureReason = $state('')

	const isSending = $derived(signInState === 'sending')
	const isSent = $derived(signInState === 'sent')
	const isFailed = $derived(signInState === 'failed')
	const hasDevLink = $derived(devLink !== '')

	const failureMessages: Record<string, string> = {
		'invalid-email': "That doesn't look like an email address.",
		'email-unavailable': "We couldn't send email just now. Try again in a minute."
	}

	const failureMessage = $derived(failureMessages[failureReason] ?? 'Something went wrong. Try again.')
	const sentMessage = $derived(`We sent a link to ${email}. It works once, for 15 minutes.`)

	const handleEmailInput = (event: Event) => {
		email = readValue(event)
	}

	const handleSubmit = async (event: SubmitEvent) => {
		event.preventDefault()
		signInState = 'sending'

		try {
			const result = await requestSignInLink(email)
			devLink = result.devLink ?? ''
			signInState = 'sent'
		} catch (sendError) {
			failureReason = getErrorReason(sendError)
			signInState = 'failed'
		}
	}

	const openDevLink = () => window.location.assign(devLink)

	const handleStartOver = () => {
		devLink = ''
		signInState = 'idle'
	}
</script>

<Page title="Sign in" size="28rem">
	{#if isSent}
		<z-column gap="6">
			<z-column gap="2">
				<z-heading tag="h1" size="xxl">Check your inbox</z-heading>
				<z-text color="muted">{sentMessage}</z-text>
			</z-column>
			{#if hasDevLink}
				<z-button size="lg" is-full-width onclick={openDevLink}>Open the sign-in link</z-button>
			{/if}
			<z-button kind="soft" is-full-width onclick={handleStartOver}>Use a different email</z-button>
		</z-column>
	{:else}
		<form onsubmit={handleSubmit}>
			<z-column gap="6">
				<z-column gap="2">
					<z-heading tag="h1" size="xxl">Sign in or join</z-heading>
					<z-text color="muted">No password. We email you a link, and it signs you in.</z-text>
				</z-column>
				{#if isExpiredLink}
					<z-alert tone="warning">That link expired or was already used. Send yourself a new one.</z-alert>
				{/if}
				<z-field label="Email">
					<z-input type="email" size="lg" is-required autocomplete="email" placeholder="you@example.com" value={email} oninput={handleEmailInput}></z-input>
				</z-field>
				{#if isFailed}
					<z-alert tone="danger">{failureMessage}</z-alert>
				{/if}
				<z-button type="submit" size="lg" is-full-width is-loading={isSending}>Email me a link</z-button>
				<z-text size="sm" color="muted">Only artists need this. Listeners never sign in.</z-text>
			</z-column>
		</form>
	{/if}
</Page>
