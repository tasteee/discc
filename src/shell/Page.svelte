<script lang="ts">
	import type { Snippet } from 'svelte'
	import { studio } from '../data/studio.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { viewport } from './viewport.svelte'

	type PagePropsT = {
		title: string
		size?: string
		children: Snippet
	}

	// One column, one width, one rhythm for every page.
	// Listeners get the name on top; a signed-in artist
	// has the sidebar or tab bar instead.
	const props: PagePropsT = $props()
	const isSignedIn = $derived(studio.status === 'ready')

	$effect(() => {
		document.title = props.title === '' ? 'tracks' : `${props.title} · tracks`
	})
</script>

<z-container size={props.size ?? '60rem'} gutter={viewport.isCompact ? '4' : '8'}>
	<z-column gap="8" padding-top={isSignedIn ? '8' : '4'} padding-bottom="12">
		{#if !isSignedIn}
			<SiteHeader />
		{/if}
		{@render props.children()}
	</z-column>
</z-container>
