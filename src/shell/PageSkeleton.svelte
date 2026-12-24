<script lang="ts">
	import Page from './Page.svelte'
	import { viewport } from './viewport.svelte'

	// Shaped like the page that's coming, so nothing jumps.
	const coverSize = $derived(viewport.isCompact ? '5.5rem' : '11rem')
	const rows = [1, 2, 3, 4, 5]
</script>

<Page title="">
	<z-grid columns="auto minmax(0, 1fr)" gap={viewport.isCompact ? '4' : '8'} aligns-y="center">
		<z-skeleton shape="rect" width={coverSize} height={coverSize}></z-skeleton>
		<z-column gap="3" width="100%" max-width="24rem">
			<z-skeleton shape="rect" width="60%" height="2.5rem"></z-skeleton>
			<z-skeleton shape="text" lines={viewport.isCompact ? 1 : 2}></z-skeleton>
		</z-column>
	</z-grid>
	<z-column gap="4">
		{#each rows as row (row)}
			<z-skeleton shape="rect" height="2.75rem"></z-skeleton>
		{/each}
	</z-column>
</Page>
