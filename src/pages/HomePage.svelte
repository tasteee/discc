<script lang="ts">
	import artistPortraits from '../assets/artist-portraits.webp'
	import { studio } from '../data/studio.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { studioPath } from '../routing/routes'

	const signInPath = '/signin'
	const isSignedIn = $derived(studio.status === 'ready')

	// Placeholder artist portraits arranged in a 4 × 2 image.
	const portraits = [
		{ position: '0% 0%', tilt: -13, drop: 0.14 },
		{ position: '33.333% 0%', tilt: -9, drop: 0.035 },
		{ position: '100% 0%', tilt: -4, drop: -0.025 },
		{ position: '66.667% 0%', tilt: -1, drop: -0.055 },
		{ position: '0% 100%', tilt: 4, drop: -0.025 },
		{ position: '66.667% 100%', tilt: 9, drop: 0.035 },
		{ position: '100% 100%', tilt: 13, drop: 0.14 }
	]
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

		<div class="artist-portraits" aria-hidden="true" style:--portraits-image={`url("${artistPortraits}")`}>
			{#each portraits as portrait (portrait.position)}
				<div
					class="artist-portrait"
					style:background-position={portrait.position}
					style:--tilt={`${portrait.tilt}deg`}
					style:--drop={portrait.drop}
				></div>
			{/each}
		</div>

		<div class="introduction-copy">
			<p>Upload your music for free and share it with a link.</p>
			<p>No ads. No sign-up or app for listeners. Only your music plays on your page.</p>
		</div>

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
		justify-items: center;
		align-content: center;
		gap: var(--space-5);
		padding-block: clamp(var(--space-8), 7vh, var(--space-16));
		text-align: center;
	}

	h1 {
		max-width: 14ch;
		font-size: clamp(2.875rem, 7.5vw, 6.25rem);
		font-weight: var(--font-weight-semibold);
		line-height: 0.98;
		letter-spacing: -0.055em;
		text-wrap: balance;
	}

	.artist-portraits {
		--portrait-size: clamp(2.75rem, 15vw, 8rem);
		--portrait-overlap: clamp(0.625rem, 3.35vw, 1.6rem);
		display: flex;
		align-items: center;
		justify-content: center;
		isolation: isolate;
		min-width: 0;
		min-height: calc(var(--portrait-size) * 1.43);
	}

	.artist-portrait {
		flex: 0 0 var(--portrait-size);
		width: var(--portrait-size);
		aspect-ratio: 1;
		border-radius: clamp(0.375rem, 1.1vw, 0.875rem);
		background: var(--surface-subtle) var(--portraits-image) no-repeat;
		background-size: 400% 200%;
		box-shadow: 0 4px 12px rgb(25 26 21 / 14%);
		transform: translateY(calc(var(--portrait-size) * var(--drop))) rotate(var(--tilt));
		transform-origin: center 65%;
	}

	.artist-portrait + .artist-portrait {
		margin-inline-start: calc(-1 * var(--portrait-overlap));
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
