<script lang="ts">
	import type { Snippet } from 'svelte'

	type PanelPropsT = {
		title?: string
		// Sits at the far end of the title, for what you can add.
		action?: Snippet
		children: Snippet
	}

	// Zest's framed list: a title bar, then rows split by
	// hairlines. Every list in the app sits in one.
	const props: PanelPropsT = $props()
</script>

<z-list>
	{#if props.title}
		<z-row aligns-x="between" aligns-y="center" gap="3" padding-x="4" min-height="3.5rem">
			<z-heading tag="h2" size="xs">{props.title}</z-heading>
			{@render props.action?.()}
		</z-row>
		<z-line></z-line>
	{/if}
	<!-- Boxed, so rows draw their own lines and z-list adds none. -->
	<z-box>{@render props.children()}</z-box>
</z-list>
