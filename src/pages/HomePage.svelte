<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import ArtistPortraits from '../parts/ArtistPortraits.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { buildPageHref, isGitHubPages } from '../routing/page-href'
	import { buildArtistPath, studioPath } from '../routing/routes'
	import { demoArtists } from '../data/demo-catalog'

	const signInPath = '/signin'
	const isSignedIn = $derived(studio.status === 'ready')
	const exampleHref = buildPageHref(buildArtistPath(demoArtists[0].slug))
</script>

<div class="home landing">
	<div class="home-frame">
		<SiteHeader>
			{#snippet end()}
				{#if !isSignedIn && !isGitHubPages}
					<a class="home-header-link" href={signInPath}>Sign in</a>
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

		{#if isGitHubPages}
			<a class="home-action isPrimary" href={exampleHref}>See an example</a>
		{:else}
			<a class="home-action isPrimary" href={isSignedIn ? studioPath : signInPath}>
				{isSignedIn ? 'Go to your page' : 'Sign up for free'}
			</a>
		{/if}
	</main>
</div>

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
