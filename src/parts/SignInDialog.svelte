<script lang="ts">
	import { getErrorReason, requestSignInLink } from '../data/studio-api'
	import { readValue } from './read-value'

	type SignInDialogPropsT = {
		mode: 'login' | 'join'
		isOpen: boolean
		onClose: () => void
	}

	type RequestStateT = 'idle' | 'sending' | 'sent' | 'failed'

	// Logging in and joining are the same email link. The
	// server makes a new artist pick a name after the first.
	const props: SignInDialogPropsT = $props()

	// The demo catalog runs without the Worker, so nothing
	// there can send an email.
	const isDemo = import.meta.env.VITE_CATALOG === 'demo'

	let email = $state('')
	let requestState = $state<RequestStateT>('idle')
	let failureReason = $state('')
	let devLink = $state('')

	const isSent = $derived(requestState === 'sent')

	const failureMessages: Record<string, string> = {
		'invalid-email': "That doesn't look like an email address.",
		'email-unavailable': "We couldn't send email just now. Try again in a minute.",
		demo: "This is a preview, so it can't send email. No link was sent."
	}

	const failureMessage = $derived(failureMessages[failureReason] ?? 'Something went wrong. Try again.')
	const formHeading = $derived(props.mode === 'join' ? 'Join tracks' : 'Log in')
	const heading = $derived(isSent ? 'Check your inbox' : formHeading)

	const description = $derived.by(() => {
		if (isSent) return `We sent a link to ${email}. It works once, for 15 minutes.`
		if (props.mode === 'join') return "Enter your email and we'll send you a link to get started. It's free, with no password."
		return "Enter your email and we'll send you a link to log in. No password."
	})

	const handleEmailInput = (event: Event) => {
		email = readValue(event)
	}

	const handleSubmit = async (event: SubmitEvent) => {
		event.preventDefault()
		if (requestState === 'sending') return

		if (isDemo) {
			failureReason = 'demo'
			requestState = 'failed'
			return
		}

		requestState = 'sending'

		try {
			const result = await requestSignInLink(email)
			devLink = result.devLink ?? ''
			requestState = 'sent'
		} catch (sendError) {
			failureReason = getErrorReason(sendError)
			requestState = 'failed'
		}
	}

	const handleStartOver = () => {
		devLink = ''
		requestState = 'idle'
	}

	const handleClose = () => {
		if (requestState !== 'sending') handleStartOver()
		props.onClose()
	}
</script>

<z-dialog size="sm" {heading} {description} is-open={props.isOpen} onclose={handleClose}>
	{#if isSent}
		<z-column gap="3">
			{#if devLink}
				<a href={devLink}>Open the sign-in link</a>
			{/if}
			<z-button kind="outline" is-full-width onclick={handleStartOver}>Use a different email</z-button>
		</z-column>
	{:else}
		<form onsubmit={handleSubmit}>
			<z-column gap="4" padding-top="2">
				<z-field label="Email">
					<z-input type="email" name="email" autocomplete="email" size="lg" is-required placeholder="you@example.com" value={email} oninput={handleEmailInput}></z-input>
				</z-field>
				{#if requestState === 'failed'}
					<z-text color="danger" size="sm" role="alert">{failureMessage}</z-text>
				{/if}
				<z-button type="submit" size="lg" tone="primary" is-full-width is-loading={requestState === 'sending'}>Email me a link</z-button>
			</z-column>
		</form>
	{/if}
</z-dialog>
