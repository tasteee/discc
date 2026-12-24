<script lang="ts">
	import type { Snippet } from 'svelte'
	import { player } from '../media/player'
	import PlayerBar from '../media/PlayerBar.svelte'
	import { setPageScroller } from './page-scroll'

	// The page scrolls, and the player floats over the end
	// of it while something is loaded.
	const props: { children: Snippet } = $props()
	const hasPlayer = $derived($player.track !== undefined)
	let scroller = $state<HTMLElement>()

	$effect(() => {
		setPageScroller(scroller)
		return () => setPageScroller(undefined)
	})
</script>

<z-grid height="100dvh" columns="minmax(0, 1fr)" rows="minmax(0, 1fr)">
	<z-scroll-area bind:this={scroller}>
		<main class={{ 'has-player': hasPlayer }}>{@render props.children()}</main>
	</z-scroll-area>
</z-grid>
<PlayerBar />

<style>
	/* Room to scroll the last row out from under the player. */
	.has-player {
		padding-bottom: 5.5rem;
	}
</style>
