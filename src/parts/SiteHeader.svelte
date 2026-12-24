<script lang="ts">
	import type { Snippet } from 'svelte'
	import { studio } from '../data/studio.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { buildArtistPath } from '../routing/routes'
	import AccountMenu from '../shell/AccountMenu.svelte'

	// The name on the left, you on the right. For a signed-in
	// artist, home is their own page.
	const props: { end?: Snippet; homePath?: string } = $props()
	const ownPath = $derived(studio.artist ? buildArtistPath(studio.artist.slug) : '/')
	const homeHref = $derived(buildPageHref(props.homePath ?? ownPath))
</script>

<z-row aligns-x="between" aligns-y="center" min-height="2.5rem" is-full-width>
	<a href={homeHref}><span class="mark" aria-hidden="true"></span>tracks</a>
	<z-row gap="2" aligns-y="center">
		{@render props.end?.()}
		{#if studio.artist}<AccountMenu artist={studio.artist} />{/if}
	</z-row>
</z-row>

<style>
	a {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		border-radius: var(--radius-sm);
		color: var(--text-strong);
		font: var(--font-weight-bold) var(--font-size-lg) / 1 var(--font-sans);
		letter-spacing: -0.02em;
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
		background: radial-gradient(circle, var(--surface-page) 0 18%, var(--text-strong) 20%);
	}
</style>
