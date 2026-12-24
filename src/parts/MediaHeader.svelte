<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { VisibilityT } from '../data/types'
	import { viewport } from '../shell/viewport.svelte'
	import Artwork from './Artwork.svelte'
	import VisibilityBadge from './VisibilityBadge.svelte'

	type MediaHeaderPropsT = {
		title: string
		image: string | undefined
		fallbackIcon?: 'music-notes' | 'playlist' | 'user'
		description?: string
		// Short facts under the title: "6 tracks", "3:07".
		facts?: string[]
		visibility?: VisibilityT
		byline?: Snippet
		// Play, and the one or two things listeners come to do.
		actions: Snippet
		// Edit, share, and more, as icons beside those.
		tools: Snippet
	}

	// Tracks and playlists open the same way:
	// picture, name, what it is, then what you can do.
	const props: MediaHeaderPropsT = $props()
	const factLine = $derived((props.facts ?? []).filter((fact) => fact !== '').join(' · '))
	const isListed = $derived(props.visibility === undefined || props.visibility === 'public')
	const hasMeta = $derived(props.byline !== undefined || factLine !== '' || !isListed)
</script>

{#snippet identity()}
	<z-column gap="1-5">
		<z-heading tag="h1" size={viewport.isCompact ? 'sm' : 'lg'}>{props.title}</z-heading>
		{#if hasMeta}
			<z-row gap="2" aligns-y="center" does-wrap>
				{@render props.byline?.()}
				{#if factLine}
					<z-text tag="span" size="sm" color="muted">{factLine}</z-text>
				{/if}
				{#if props.visibility}
					<VisibilityBadge visibility={props.visibility} />
				{/if}
			</z-row>
		{/if}
	</z-column>
{/snippet}

{#snippet description()}
	{#if props.description}
		<z-box max-width="38rem"><z-text size="sm" color="muted">{props.description}</z-text></z-box>
	{/if}
{/snippet}

{#snippet tools()}
	<z-row gap="0-5" aligns-y="center">{@render props.tools()}</z-row>
{/snippet}

{#snippet controls()}
	<z-row gap="2" aligns-y="center">
		{@render props.actions()}
		{@render tools()}
	</z-row>
{/snippet}

<z-card kind="filled">
	{#if viewport.isCompact}
		<z-column gap="4">
			<z-grid columns="96px minmax(0, 1fr)" gap="4" aligns-y="center">
				<Artwork src={props.image} width="96px" fallbackIcon={props.fallbackIcon} isEager />
				{@render identity()}
			</z-grid>
			{@render description()}
			{@render controls()}
		</z-column>
	{:else}
		<z-grid columns="176px minmax(0, 1fr)" gap="6" aligns-y="center">
			<Artwork src={props.image} width="176px" fallbackIcon={props.fallbackIcon} isEager />
			<z-column gap="4">
				<z-column gap="2">
					{@render identity()}
					{@render description()}
				</z-column>
				{@render controls()}
			</z-column>
		</z-grid>
	{/if}
</z-card>
