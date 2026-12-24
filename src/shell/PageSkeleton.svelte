<script lang="ts">
	import { router } from '../routing/router.svelte'
	import Page from './Page.svelte'
	import { viewport } from './viewport.svelte'

	// Shaped like the page that's coming, so nothing jumps.
	const isArtist = $derived(router.route.kind === 'artist')
	const coverSize = $derived(viewport.isCompact ? '16rem' : '14rem')
	const rows = [1, 2, 3, 4, 5]
</script>

{#snippet lines()}
	<z-column gap="4" width="100%" max-width="24rem">
		<z-skeleton shape="rect" width="60%" height="2.5rem"></z-skeleton>
		<z-skeleton shape="text" lines={2}></z-skeleton>
	</z-column>
{/snippet}

<Page title="">
	{#if isArtist}
		<z-column gap="6">
			<z-skeleton shape="rect" height={viewport.isCompact ? '6.5rem' : '13.25rem'}></z-skeleton>
			{@render lines()}
		</z-column>
	{:else}
		<z-grid columns={viewport.isCompact ? 'minmax(0, 1fr)' : '14rem minmax(0, 1fr)'} gap="8" aligns-y="center">
			<z-skeleton shape="rect" width={coverSize} height={coverSize}></z-skeleton>
			{@render lines()}
		</z-grid>
	{/if}
	<z-column gap="4">
		{#each rows as row (row)}
			<z-skeleton shape="rect" height="2.75rem"></z-skeleton>
		{/each}
	</z-column>
</Page>
