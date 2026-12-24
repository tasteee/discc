<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import ArtistPortraits from '../parts/ArtistPortraits.svelte'
	import SignInDialog from '../parts/SignInDialog.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { buildPageHref, isGitHubPages } from '../routing/page-href'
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

	const exampleHref = buildPageHref(buildArtistPath(demoArtists[0].slug))
</script>

<div class="home landing">
	<div class="home-frame">
		<SiteHeader>
			{#snippet end()}
				{#if !isSignedIn}
					<z-button kind="ghost" onclick={openLogin}>Log in</z-button>
					<z-button tone="primary" onclick={openJoin}>Join</z-button>
				{/if}
			{/snippet}
		</SiteHeader>
	</div>

	<main class="home-frame introduction">
		<h1>A quiet place for your music.</h1>

		<ArtistPortraits />

		<div class="introduction-copy">
			<p>Upload your music for free and share it with a link.</p>
			<p>No ads. No sign-up or app for listeners. Only your music plays on your page.</p>
		</div>

		{#if isSignedIn}
			<a class="home-action isPrimary" href={studioPath}>Go to your page</a>
		{:else}
			<z-button size="lg" tone="primary" onclick={openJoin}>Join for free</z-button>
		{/if}
		{#if isGitHubPages}
			<a class="home-header-link" href={exampleHref}>See an example</a>
		{/if}
	</main>
</div>

<SignInDialog mode={signInMode} isOpen={isSignInOpen} onClose={closeSignIn} />

<style>
	.landing {
		box-sizing: border-box;
		display: grid;
		grid-template-rows: auto 1fr;
		gap: 0;
		min-height: min(100svh, 56rem);
	}

	.introduction {
		display: grid;
		justify-items: center;
		align-content: center;
		gap: var(--space-5);
		padding-block: clamp(var(--space-8), 7vh, var(--space-16));
		text-align: center;
	}

	h1 {
		max-width: 14.5ch;
		font-size: clamp(2.875rem, 7.5vw, 6.25rem);
		font-weight: var(--font-weight-semibold);
		line-height: 0.98;
		letter-spacing: -0.055em;
		text-wrap: balance;
	}

	.introduction-copy {
		display: grid;
		gap: var(--space-2);
		max-width: 30rem;
		color: var(--text-secondary);
		font-size: var(--font-size-lg);
		text-wrap: balance;
	}

	.introduction-copy p:first-child {
		color: var(--text-strong);
	}
</style>
