<script lang="ts">
	import type { Snippet } from 'svelte'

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
	<z-column gap="2">
		<z-display size="sm">{props.title}</z-display>
		<z-text color="muted">{props.description}</z-text>
	</z-column>
	{@render props.action?.()}
</z-row>
