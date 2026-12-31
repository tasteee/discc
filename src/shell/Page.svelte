<script lang="ts">
	import type { Snippet } from 'svelte'
	import { viewport } from './viewport.svelte'

	type PagePropsT = {
		title: string
		// Forms sit in a narrow column.
		size?: string
		isFixed?: boolean
		children: Snippet
	}

	// One column, one width, one rhythm for every page.
	const props: PagePropsT = $props()
	const gutter = $derived(viewport.isCompact ? '4' : '8')

	$effect(() => {
		document.title = props.title === '' ? 'discc' : `${props.title} · discc`
	})
</script>

<z-container size="72rem" {gutter} class={props.isFixed ? 'fixed' : undefined}>
	<z-container size={props.size ?? '100%'} gutter="0" class={props.isFixed ? 'fixed' : undefined}>
		<z-column is-full-height={props.isFixed} gap={viewport.isCompact ? '4' : '6'} padding-y={viewport.isCompact ? '4' : '6'}>
			{@render props.children()}
		</z-column>
	</z-container>
</z-container>

<style>
	.fixed {
		height: 100%;
	}
</style>
