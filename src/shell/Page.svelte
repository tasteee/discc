<script lang="ts">
	import type { Snippet } from 'svelte'
	import { viewport } from './viewport.svelte'

	type PagePropsT = {
		title: string
		// Forms sit in a narrow column.
		size?: string
		children: Snippet
	}

	// One column, one width, one rhythm for every page.
	const props: PagePropsT = $props()
	const gutter = $derived(viewport.isCompact ? '4' : '8')

	$effect(() => {
		document.title = props.title === '' ? 'tracks' : `${props.title} · tracks`
	})
</script>

<z-container size="72rem" {gutter}>
	<z-container size={props.size ?? '100%'} gutter="0">
		<z-column gap={viewport.isCompact ? '4' : '6'} padding-y={viewport.isCompact ? '4' : '6'}>
			{@render props.children()}
		</z-column>
	</z-container>
</z-container>
