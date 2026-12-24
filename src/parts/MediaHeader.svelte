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
		description?: string
		// Short facts under the title: "6 tracks", "3:07".
		facts: string[]
		visibility?: VisibilityT
		byline?: Snippet
		actions: Snippet
	}

	// Artists, tracks, and playlists all open the same way:
	// picture, name, facts, then what you can do.
	const props: MediaHeaderPropsT = $props()
	const isArtist = $derived(props.kind === 'Artist')
	const imageWidth = $derived(viewport.isCompact ? '144px' : '208px')
	const factLine = $derived(props.facts.filter((fact) => fact !== '').join(' · '))
</script>

<z-row gap="6" aligns-y="center" stack-below="small">
	<Artwork src={props.image} width={imageWidth} isRound={isArtist} isEager />
	<z-column gap="4" is-full-width>
		<z-column gap="2">
			<z-row gap="2" aligns-y="center">
				<z-text size="sm" color="muted">{props.kind}</z-text>
				{#if props.visibility}
					<VisibilityBadge visibility={props.visibility} />
				{/if}
			</z-row>
			<z-display size="sm">{props.title}</z-display>
			<z-row gap="2" aligns-y="center" does-wrap>
				{@render props.byline?.()}
				<z-text size="sm" color="muted">{factLine}</z-text>
			</z-row>
		</z-column>
		{#if props.description}
			<z-box max-width="36rem"><z-text>{props.description}</z-text></z-box>
		{/if}
		<z-row gap="2" aligns-y="center" does-wrap>
			{@render props.actions()}
		</z-row>
	</z-column>
</z-row>
