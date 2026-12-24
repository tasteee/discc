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
		// A wide picture. It sits to the right of the square one.
		banner?: string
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
		// Beside the description, like an artist's links.
		footer?: Snippet
	}

	// Artists, tracks, and playlists all open the same way:
	// picture, then name with what you can do to it, then
	// what it is.
	const props: MediaHeaderPropsT = $props()
	const factLine = $derived((props.facts ?? []).filter((fact) => fact !== '').join(' · '))
	const isListed = $derived(props.visibility === undefined || props.visibility === 'public')
	const hasMeta = $derived(factLine !== '' || !isListed)
	const isLongTitle = $derived(props.title.length > (viewport.isCompact ? 14 : 24))
	const titleSize = $derived(viewport.isCompact ? (isLongTitle ? 'md' : 'lg') : isLongTitle ? 'lg' : 'xl')
</script>

{#snippet cover()}
	{#if props.track}
		<PlayableArt track={props.track} queue={props.queue} width="100%" isLarge />
	{:else}
		<Artwork src={props.image} width="100%" radius="lg" fallbackIcon={props.fallbackIcon} isEager />
	{/if}
{/snippet}

{#snippet details()}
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
		<div class="about">
			{#if props.description}
				<z-box max-width="40rem"><z-text color="muted">{props.description}</z-text></z-box>
			{/if}
			{@render props.footer?.()}
		</div>
	</div>
{/snippet}

{#if props.banner}
	<header class="with-banner">
		<div class="pictures">
			{@render cover()}
			<z-image src={props.banner} alt="" ratio={viewport.isCompact ? '2.4/1' : '4/1'} radius="lg" is-eager></z-image>
		</div>
		{@render details()}
	</header>
{:else}
	<header class="with-cover">
		<div class={['cover', { 'is-large': props.track }]}>{@render cover()}</div>
		{@render details()}
	</header>
{/if}

<style>
	.with-banner {
		display: grid;
		gap: var(--space-6);
	}

	/* Column widths match the picture ratios, so both come
	   out the same height. */
	.pictures {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 4fr);
		gap: var(--space-3);
	}

	.with-cover {
		display: grid;
		grid-template-columns: 14rem minmax(0, 1fr);
		gap: var(--space-8);
		align-items: center;
	}

	.details {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
		min-width: 0;
	}

	.title-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
	}

	/* Never squeezed or pushed off by a long title. */
	.title-row > z-row {
		flex: none;
	}

	.about {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3) var(--space-6);
	}

	.about:not(:has(*)) {
		display: none;
	}

	z-heading {
		--z-heading-color: var(--text-strong);
		min-width: 0;
		letter-spacing: -0.03em;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}

	z-heading::part(base) {
		line-height: 1.1;
	}

	@media (max-width: 47.99rem) {
		.with-banner {
			gap: var(--space-4);
		}

		.pictures {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2.4fr);
			gap: var(--space-2);
		}

		.with-cover {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-5);
		}

		/* A track's artwork is its play button, so it fills the
		   screen. Any other cover makes way for the list. */
		.cover:not(.is-large) {
			width: 10rem;
		}

		.about {
			flex-direction: column;
			align-items: start;
		}
	}
</style>
