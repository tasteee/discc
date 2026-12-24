<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import ArtistPortraits from '../parts/ArtistPortraits.svelte'
	import SignInDialog from '../parts/SignInDialog.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { buildPageHref, isGitHubPages } from '../routing/page-href'
	import { navigate } from '../routing/router.svelte'
	import { viewport } from '../shell/viewport.svelte'
	import { buildArtistPath, studioPath } from '../routing/routes'
	import { demoArtists } from '../data/demo-catalog'

	// Someone who joined but hasn't named their page yet is
	// signed in too. /studio finishes setting them up.
	const isSignedIn = $derived(studio.status === 'ready' || studio.status === 'no-artist')
	let signInMode = $state<'login' | 'join'>('join')
	let isSignInOpen = $state(false)

	const openLogin = () => {
		signInMode = 'login'
		isSignInOpen = true
	}

	const openJoin = () => {
		signInMode = 'join'
		isSignInOpen = true
	}

	const closeSignIn = () => {
		isSignInOpen = false
	}

	const openStudio = () => navigate(studioPath)
	const exampleHref = buildPageHref(buildArtistPath(demoArtists[0].slug))

	$effect(() => {
		document.title = 'tracks'
	})
</script>

<z-container size="72rem" gutter={viewport.isCompact ? '4' : '8'}>
	<z-column gap="0" padding-y="4">
		<SiteHeader homePath="/">
			{#snippet end()}
				{#if !isSignedIn}
					<z-button kind="ghost" onclick={openLogin}>Log in</z-button>
					<z-button tone="primary" onclick={openJoin}>Join</z-button>
				{/if}
			{/snippet}
		</SiteHeader>

		<z-center does-center-text padding-y="16">
			<z-column gap="5" aligns-x="center">
				<z-box max-width="54rem"><z-display>A quiet place for your music.</z-display></z-box>

				<ArtistPortraits />

				<z-column gap="2" max-width="30rem">
					<z-text size="lg">Upload your music for free and share it with a link.</z-text>
					<z-text size="lg" color="muted">No ads. No sign-up or app for listeners. Only your music plays on your page.</z-text>
				</z-column>

				{#if isSignedIn}
					<z-button size="lg" tone="primary" onclick={openStudio}>Go to your page</z-button>
				{:else}
					<z-button size="lg" tone="primary" onclick={openJoin}>Join for free</z-button>
				{/if}
				{#if isGitHubPages}
					<z-link href={exampleHref} size="sm" tone="primary">See an example</z-link>
				{/if}
			</z-column>
		</z-center>
	</z-column>
</z-container>

<SignInDialog mode={signInMode} isOpen={isSignInOpen} onClose={closeSignIn} />
