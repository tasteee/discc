<script lang="ts">
	import Page from './Page.svelte'
	import { viewport } from './viewport.svelte'

	// Shaped like the page that's coming, so nothing jumps.
	const pictureWidth = $derived(viewport.isCompact ? '96px' : '176px')
	const rows = [1, 2, 3, 4, 5]
</script>

<Page title="">
	<z-row gap="6" aligns-y="center">
		<z-skeleton shape="rect" width={pictureWidth} height={pictureWidth}></z-skeleton>
		<z-column gap="3" width="200px" max-width="50%">
			<z-skeleton shape="text" lines={3}></z-skeleton>
		</z-column>
	</z-row>
	<z-column gap="3">
		{#each rows as row (row)}
			<z-skeleton shape="rect" height="36px"></z-skeleton>
		{/each}
	</z-column>
</Page>
