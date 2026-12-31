<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { router } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'
	import AccountMenu from './AccountMenu.svelte'
	import { logoPreview } from './logo-preview.svelte'
	import SettingsMenu from './SettingsMenu.svelte'
	import { theme } from './theme.svelte'
	import { viewport } from './viewport.svelte'

	// For a signed-in artist, the name leads to their own page.
	const props: { onLogIn: () => void } = $props()
	const isHome = $derived(router.route.kind === 'home')
	const isTrack = $derived(router.route.kind === 'track')
	const isSignInPage = $derived(router.route.kind === 'signin')
	const homePath = $derived(studio.artist && !isHome ? buildArtistPath(studio.artist.slug) : '/')
	const canLogIn = $derived(studio.status === 'signed-out' && !isSignInPage)
</script>

{#snippet contents()}
	<a href={buildPageHref(homePath)}>
		<img class="logo" src={logoPreview.src(isTrack ? 'dark' : theme.current)} alt="discc" width="90" height="30" />
	</a>
	<z-row gap="1" aligns-y="center">
		<SettingsMenu />
		{#if studio.artist}
			<AccountMenu artist={studio.artist} />
		{:else if canLogIn}
			<z-button kind="outline" size="sm" onclick={props.onLogIn}>Log in</z-button>
		{/if}
	</z-row>
{/snippet}

<header class={{ overlay: isTrack }} data-theme={isTrack ? 'dark' : undefined}>
	{#if isTrack}
		<div class="track-layout">{@render contents()}</div>
	{:else}
		<z-surface radius="none" padding="0">
			<z-container size="72rem" gutter={viewport.isCompact ? '4' : '8'}>
				<z-row height="3.5rem" aligns-x="between" aligns-y="center">
					{@render contents()}
				</z-row>
			</z-container>
		</z-surface>
	{/if}
</header>

<style>
	z-surface {
		--z-surface-border-color: var(--border-default);
		--z-surface-shadow: none;
		border-width: 0 0 var(--control-border-width);
	}

	a {
		display: inline-flex;
		border-radius: var(--radius-sm);
	}

	a:focus-visible {
		outline: 2px solid var(--border-focus);
		outline-offset: 4px;
	}

	.logo {
		width: auto;
		height: 1.875rem;
	}

	.overlay .logo {
		height: 2.375rem;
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

	.track-layout {
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-inline: auto;
		height: clamp(4.5rem, 10dvh, 6.5rem);
		max-width: 100rem;
		padding-inline: clamp(1.25rem, 4.5vw, 5rem);
	}

	.overlay z-button::part(base) {
		border-radius: 2rem;
		border-color: #ffffff55;
		padding-inline: 1.1rem;
		color: white;
	}
</style>
