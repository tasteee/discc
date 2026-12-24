<script lang="ts">
	import type { Snippet } from 'svelte'
	import { studio } from '../data/studio.svelte'
	import PlayerBar from '../media/PlayerBar.svelte'
	import { setPageScroller } from './page-scroll'
	import Sidebar from './Sidebar.svelte'
	import TabBar from './TabBar.svelte'
	import { viewport } from './viewport.svelte'

	// The frame that never moves: places on the left, the
	// page beside them, the player along the bottom. A
	// phone puts the places under the player.
	const props: { hasNav: boolean; children: Snippet } = $props()

	const canNavigate = $derived(props.hasNav && studio.status === 'ready')
	const hasSidebar = $derived(canNavigate && !viewport.isCompact)
	const hasTabBar = $derived(canNavigate && viewport.isCompact)
	const columns = $derived(hasSidebar ? '17rem minmax(0, 1fr)' : 'minmax(0, 1fr)')
	let scroller = $state<HTMLElement>()

	$effect(() => {
		setPageScroller(scroller)
		return () => setPageScroller(undefined)
	})
</script>

<z-grid height="100dvh" columns="minmax(0, 1fr)" rows="minmax(0, 1fr) auto auto">
	<z-grid {columns} rows="minmax(0, 1fr)" min-height="0">
		{#if hasSidebar}
			<z-grid rows="minmax(0, 1fr)" padding="3" padding-right="0"><Sidebar /></z-grid>
		{/if}
		<z-scroll-area bind:this={scroller}>
			<main>{@render props.children()}</main>
		</z-scroll-area>
	</z-grid>
	<PlayerBar />
	{#if hasTabBar}
		<TabBar />
	{/if}
</z-grid>
