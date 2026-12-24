<script lang="ts">
	import type { Snippet } from 'svelte'
	import { viewport } from '../shell/viewport.svelte'

	type PageHeaderPropsT = {
		title: string
		description: string
		action?: Snippet
	}

	// The top of a page about you, like Following. Pages
	// about music use MediaHeader.
	const props: PageHeaderPropsT = $props()
</script>

<z-row gap="4" aligns-x="between" aligns-y="end" is-full-width>
	<z-column gap="1">
		<z-heading tag="h1" size={viewport.isCompact ? 'md' : 'lg'}>{props.title}</z-heading>
		<z-text size="sm" color="muted">{props.description}</z-text>
	</z-column>
	{@render props.action?.()}
</z-row>
