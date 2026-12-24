<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { VisibilityT } from '../data/types'
	import { viewport } from '../shell/viewport.svelte'
	import Artwork from './Artwork.svelte'
	import VisibilityBadge from './VisibilityBadge.svelte'

	type MediaHeaderPropsT = {
		kind: 'Artist' | 'Track' | 'Playlist'
		title: string
		image: string | undefined
		// A wide picture. It sits to the right of the square one.
		banner?: string
		description?: string
		// Short facts under the title: "6 tracks", "3:07".
		facts?: string[]
		visibility?: VisibilityT
		byline?: Snippet
		// Play, and the one or two things listeners come to do.
		actions: Snippet
		// Edit, share, and more, as icons in the top corner.
		tools: Snippet
	}

	// Artists, tracks, and playlists all open the same way:
	// picture, name, facts, then what you can do.
	const props: MediaHeaderPropsT = $props()
	const isArtist = $derived(props.kind === 'Artist')
	const bannerRatio = $derived(viewport.isCompact ? 3 : 4)
	const imageWidth = $derived(viewport.isCompact ? '112px' : '208px')
	const factLine = $derived((props.facts ?? []).filter((fact) => fact !== '').join(' · '))
</script>

{#snippet details()}
	<z-column gap="4" is-full-width>
		<z-column gap="2">
			<z-row gap="2" aligns-x="between" aligns-y="center">
				<z-row gap="2" aligns-y="center">
					<z-text size="sm" color="muted">{props.kind}</z-text>
					{#if props.visibility}
						<VisibilityBadge visibility={props.visibility} />
					{/if}
				</z-row>
				<z-row gap="1" aligns-y="center">
					{@render props.tools()}
				</z-row>
			</z-row>
			<z-display size="sm">{props.title}</z-display>
			{#if props.byline || factLine}
				<z-row gap="2" aligns-y="center" does-wrap>
					{@render props.byline?.()}
					{#if factLine}
						<z-text size="sm" color="muted">{factLine}</z-text>
					{/if}
				</z-row>
			{/if}
		</z-column>
		{#if props.description}
			<z-box max-width="36rem"><z-text>{props.description}</z-text></z-box>
		{/if}
		<z-row gap="2" aligns-y="center" does-wrap>
			{@render props.actions()}
		</z-row>
	</z-column>
{/snippet}

{#if props.banner}
	<z-column gap="6">
		<!-- Column widths match the picture ratios, so both are the same height. -->
		<z-grid columns={`minmax(0, 1fr) minmax(0, ${bannerRatio}fr)`} gap={viewport.isCompact ? '2' : '4'}>
			<Artwork src={props.image} width="100%" isPerson={isArtist} isEager />
			<z-image src={props.banner} alt="" ratio={`${bannerRatio}/1`} radius="md" is-eager></z-image>
		</z-grid>
		{@render details()}
	</z-column>
{:else}
	<z-row gap="6" aligns-y="center" stack-below="small">
		<Artwork src={props.image} width={imageWidth} isPerson={isArtist} isEager />
		{@render details()}
	</z-row>
{/if}
