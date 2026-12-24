<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { studioPath } from '../routing/routes'

	const signInPath = '/signin'
	const isSignedIn = $derived(studio.status === 'ready')
</script>

<div class="home landing">
	<div class="home-frame">
		<SiteHeader>
			{#snippet end()}
				{#if !isSignedIn}
					<a class="home-header-link" href={signInPath}>Sign in</a>
				{/if}
			{/snippet}
		</SiteHeader>
	</div>

	<main class="home-frame introduction">
		<h1>A quiet place for music.</h1>
		<p class="home-lede">Upload your music and share it with a link. Anyone can listen in their browser without an account or an app.</p>
		<p class="home-lede">No ads. No autoplay recommendations.</p>
		<a class="home-action isPrimary" href={isSignedIn ? studioPath : signInPath}>
			{isSignedIn ? 'Go to your page' : 'Sign up for free'}
		</a>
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
		justify-items: start;
		align-content: center;
		gap: var(--space-4);
		padding-block: clamp(var(--space-12), 10vh, var(--space-24));
	}

	h1 {
		max-width: 12ch;
		margin-bottom: var(--space-2);
		font-size: clamp(3rem, 8.5vw, 7.5rem);
		font-weight: var(--font-weight-semibold);
		line-height: 0.98;
		letter-spacing: -0.055em;
		text-wrap: balance;
	}

	.home-action {
		margin-top: var(--space-2);
	}
</style>
