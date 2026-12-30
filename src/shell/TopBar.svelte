<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { router } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'
	import AccountMenu from './AccountMenu.svelte'
	import SettingsMenu from './SettingsMenu.svelte'

	// For a signed-in artist, the name leads to their own page.
	const props: { onLogIn: () => void } = $props()
	const isHome = $derived(router.route.kind === 'home')
	const isTrack = $derived(router.route.kind === 'track')
	const isSignInPage = $derived(router.route.kind === 'signin')
	const homePath = $derived(studio.artist && !isHome ? buildArtistPath(studio.artist.slug) : '/')
	const canLogIn = $derived(studio.status === 'signed-out' && !isSignInPage)
</script>

<header class={{ overlay: isTrack }} data-theme={isTrack ? 'dark' : undefined}>
	<div>
		<a href={buildPageHref(homePath)}><span class="mark" aria-hidden="true"></span>discc</a>
		<z-row gap="1" aligns-y="center">
			<SettingsMenu />
			{#if studio.artist}
				<AccountMenu artist={studio.artist} />
			{:else if canLogIn}
				<z-button kind="outline" size="sm" onclick={props.onLogIn}>Log in</z-button>
			{/if}
		</z-row>
	</div>
</header>

<style>
	header {
		border-bottom: 1px solid var(--border-default);
		background: var(--surface-default);
	}

	/* As wide as the page under it. */
	div {
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: space-between;
		max-width: 72rem;
		height: 3.5rem;
		margin-inline: auto;
		padding-inline: var(--space-8);
	}

	a {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		border-radius: var(--radius-sm);
		color: var(--text-strong);
		font: var(--font-weight-bold) var(--font-size-lg) / 1 var(--font-sans);
		letter-spacing: -0.03em;
		text-decoration: none;
	}

	a:focus-visible {
		outline: 2px solid var(--border-focus);
		outline-offset: 4px;
	}

	/* A record: a disc with its hole. */
	.mark {
		width: 0.875rem;
		aspect-ratio: 1;
		border-radius: var(--radius-full);
		background: radial-gradient(circle, var(--surface-default) 0 18%, var(--text-strong) 20%);
	}

	/* Keep normal header spacing on error pages. */
	.overlay {
		background: #101014;
		border: 0;
	}

	.overlay:has(~ :global(.track-page), ~ :global(.track-loading)) {
		position: absolute;
		inset: 0 0 auto;
		z-index: 1;
		background: transparent;
	}

	.overlay div {
		height: clamp(4.5rem, 10dvh, 6.5rem);
		max-width: 100rem;
		padding-inline: clamp(1.25rem, 4.5vw, 5rem);
	}

	.overlay a {
		color: white;
		font-size: 1.55rem;
		letter-spacing: -0.065em;
	}

	.overlay .mark {
		width: 1.15rem;
		background: radial-gradient(circle, transparent 0 18%, white 20%);
	}

	.overlay z-button::part(base) {
		border-radius: 2rem;
		border-color: #ffffff55;
		padding-inline: 1.1rem;
		color: white;
	}

	@media (max-width: 47.99rem) {
		div {
			padding-inline: var(--space-4);
		}
	}
</style>
