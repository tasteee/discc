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
		<z-box class="description" max-width="40rem">
			<z-scroll-area max-height="min(8rem, 18dvh)" aria-label="Description">
				<z-text color="muted">{props.description}</z-text>
			</z-scroll-area>
		</z-box>
	{/if}
{/snippet}

<header>
	<z-grid
		columns={props.track ? 'minmax(0, 1fr)' : '5.5rem minmax(0, 1fr)'}
		medium-columns="11rem minmax(0, 1fr)"
		gap-x={viewport.isCompact ? '4' : '8'}
		gap-y="3"
		aligns-y="center"
	>
		{#if props.track}
			<PlayableArt track={props.track} queue={props.queue} width="100%" isLarge />
		{:else}
			<Artwork src={props.image} width="100%" radius="lg" fallbackIcon={props.fallbackIcon} isEager />
		{/if}
		<z-column class="details" gap="2" aligns-x="start">
			{@render props.trail?.()}
			<z-row class="title-row" is-full-width gap={viewport.isCompact ? '2' : '4'} aligns-x="between" aligns-y="center">
				<z-heading tag="h1" size={titleSize}>{props.title}</z-heading>
				<z-row gap="2" aligns-y="center">{@render props.actions()}</z-row>
			</z-row>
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
		</z-column>
		<!-- A phone has no room for it beside the picture. -->
		{#if viewport.isCompact}{@render description()}{/if}
	</z-grid>
</header>

<style>
	.details::part(base) {
		align-self: stretch;
	}

	/* Never squeezed or pushed off by a long title. */
	.title-row > z-row {
		flex: none;
	}

	z-heading {
		min-width: 0;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}

	.description {
		grid-column: 1 / -1;
	}
</style>
