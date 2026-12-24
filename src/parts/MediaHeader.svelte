<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { CatalogTrackT, VisibilityT } from '../data/types'
	import PlayableArt from '../media/PlayableArt.svelte'
	import { viewport } from '../shell/viewport.svelte'
	import Artwork from './Artwork.svelte'
	import VisibilityBadge from './VisibilityBadge.svelte'

	type MediaHeaderPropsT = {
		title: string
		image: string | undefined
		fallbackIcon?: 'music-notes' | 'playlist' | 'user'
		// Given, the picture plays this track.
		track?: CatalogTrackT
		queue?: CatalogTrackT[]
		description?: string
		// Short facts under the title: "6 tracks", "3:07".
		facts?: string[]
		visibility?: VisibilityT
		// Where this lives, above the title.
		trail?: Snippet
		// Icons at the end of the title's own row.
		actions: Snippet
		// After the description, like an artist's links.
		footer?: Snippet
	}

	// Artists, tracks, and playlists all open the same way:
	// the picture, and beside it the name with what you can
	// do to it, then what it is.
	const props: MediaHeaderPropsT = $props()
	const factLine = $derived((props.facts ?? []).filter((fact) => fact !== '').join(' · '))
	const isListed = $derived(props.visibility === undefined || props.visibility === 'public')
	const hasMeta = $derived(factLine !== '' || !isListed)
	const isLongTitle = $derived(props.title.length > 24)
	const titleSize = $derived(viewport.isCompact ? (isLongTitle ? 'xs' : 'sm') : isLongTitle ? 'lg' : 'xl')
</script>

{#snippet description()}
	{#if props.description}
		<z-box max-width="40rem"><z-text color="muted">{props.description}</z-text></z-box>
	{/if}
{/snippet}

<header class={{ 'has-track': props.track }}>
	{#if props.track}
		<PlayableArt track={props.track} queue={props.queue} width="100%" isLarge />
	{:else}
		<Artwork src={props.image} width="100%" radius="lg" fallbackIcon={props.fallbackIcon} isEager />
	{/if}
	<div class="details">
		{@render props.trail?.()}
		<div class="title-row">
			<z-heading tag="h1" size={titleSize}>{props.title}</z-heading>
			<z-row gap="2" aligns-y="center">{@render props.actions()}</z-row>
		</div>
		{#if hasMeta}
			<z-row gap="2" aligns-y="center" does-wrap>
				{#if factLine}
					<z-text tag="span" color="muted">{factLine}</z-text>
				{/if}
				{#if props.visibility}
					<VisibilityBadge visibility={props.visibility} />
				{/if}
			</z-row>
		{/if}
		{#if !viewport.isCompact}{@render description()}{/if}
		{@render props.footer?.()}
	</div>
	<!-- A phone has no room for it beside the picture. -->
	{#if viewport.isCompact}{@render description()}{/if}
</header>

<style>
	header {
		display: grid;
		grid-template-columns: 11rem minmax(0, 1fr);
		gap: var(--space-8);
		align-items: center;
	}

	.details {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-2);
		justify-items: start;
		min-width: 0;
	}

	.title-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		width: 100%;
	}

	/* Never squeezed or pushed off by a long title. */
	.title-row > z-row {
		flex: none;
	}

	/* Zest barely tightens its biggest type. */
	z-heading {
		--z-heading-color: var(--text-strong);
		--font-heading-tracking-scale: 3.8;
		min-width: 0;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}

	z-heading::part(base) {
		line-height: 1.1;
	}

	@media (max-width: 47.99rem) {
		header {
			grid-template-columns: 5.5rem minmax(0, 1fr);
			gap: var(--space-3) var(--space-4);
		}

		header > :global(z-box) {
			grid-column: 1 / -1;
		}

		.title-row {
			gap: var(--space-2);
		}

		/* A track's artwork is its play button, so it gets the
		   whole width. */
		.has-track {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
