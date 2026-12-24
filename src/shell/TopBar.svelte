<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { router } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'
	import AccountMenu from './AccountMenu.svelte'
	import SettingsMenu from './SettingsMenu.svelte'

	// The same on every page: the name on the left, then
	// settings and you on the right. For a signed-in artist,
	// the name leads to their own page.
	const props: { onLogIn: () => void } = $props()
	const isHome = $derived(router.route.kind === 'home')
	const isSignInPage = $derived(router.route.kind === 'signin')
	const homePath = $derived(studio.artist && !isHome ? buildArtistPath(studio.artist.slug) : '/')
	const canLogIn = $derived(studio.status === 'signed-out' && !isSignInPage)
</script>

<header>
	<div>
		<a href={buildPageHref(homePath)}><span class="mark" aria-hidden="true"></span>tracks</a>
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

	@media (max-width: 47.99rem) {
		div {
			padding-inline: var(--space-4);
		}
	}
</style>
