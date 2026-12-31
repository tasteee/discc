<script lang="ts">
	import type { Snippet } from 'svelte'
	import { player } from '../media/player'
	import PlayerBar from '../media/PlayerBar.svelte'
	import SignInDialog from '../parts/SignInDialog.svelte'
	import { router } from '../routing/router.svelte'
	import { setPageScroller } from './page-scroll'
	import TopBar from './TopBar.svelte'

	// The top bar stays put, the page scrolls under it, and
	// the player floats over the end while a track is loaded.
	const props: { children: Snippet } = $props()
	const isTrack = $derived(router.route.kind === 'track')
	const hasFixedLists = $derived(router.route.kind === 'artist' || router.route.kind === 'playlist')
	const hasPlayer = $derived(!isTrack && $player.track !== undefined)
	let scroller = $state<HTMLElement>()
	let isLogInOpen = $state(false)

	const openLogIn = () => (isLogInOpen = true)
	const closeLogIn = () => (isLogInOpen = false)

	$effect(() => {
		setPageScroller(scroller)
		return () => setPageScroller(undefined)
	})
</script>

<div class={{ immersive: isTrack }}>
	{#if !isTrack}<TopBar onLogIn={openLogIn} />{/if}
	<z-scroll-area bind:this={scroller} class={hasFixedLists ? 'fixed-lists' : undefined}>
		<main class={{ 'has-player': hasPlayer, 'has-fixed-lists': hasFixedLists }}>
			{#if isTrack}<TopBar onLogIn={openLogIn} />{/if}
			{@render props.children()}
		</main>
	</z-scroll-area>
</div>
{#if !isTrack}<PlayerBar />{/if}
<SignInDialog mode="login" isOpen={isLogInOpen} onClose={closeLogIn} />

<style>
	/* Fixed, so nothing outside it, like a closed dialog, can
	   make the window itself scroll. */
	div {
		position: fixed;
		inset: 0;
		display: grid;
		grid-template: auto minmax(0, 1fr) / minmax(0, 1fr);
	}

	/* Room to scroll the last row out from under the player. */
	.has-player {
		padding-bottom: 5rem;
	}

	.fixed-lists {
		height: 100%;
	}

	.fixed-lists::part(viewport) {
		height: 100%;
		overflow: hidden;
	}

	.has-fixed-lists {
		box-sizing: border-box;
		height: 100%;
		overflow: hidden;
	}

	@media (max-width: 47.99rem) {
		.has-player {
			padding-bottom: calc(4.5rem + env(safe-area-inset-bottom));
		}
	}

	.immersive {
		grid-template-rows: minmax(0, 1fr);
	}

	.immersive main {
		position: relative;
	}
</style>
