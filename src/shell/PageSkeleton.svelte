<script lang="ts">
	import Page from './Page.svelte'
	import { viewport } from './viewport.svelte'

	// Shaped like the page that's coming, so nothing jumps.
	const pictureWidth = $derived(viewport.isCompact ? '80px' : '112px')
	const rows = [1, 2, 3, 4, 5]
</script>

<Page title="">
	<z-column gap="4">
		<z-card kind="filled">
			<z-row gap="5" aligns-y="center">
				<z-skeleton shape="rect" width={pictureWidth} height={pictureWidth}></z-skeleton>
				<z-column gap="3" width="200px" max-width="50%">
					<z-skeleton shape="text" lines={3}></z-skeleton>
				</z-column>
			</z-row>
		</z-card>
		<z-card kind="filled" gap="4">
			{#each rows as row (row)}
				<z-skeleton shape="rect" height="36px"></z-skeleton>
			{/each}
		</z-card>
	</z-column>
</Page>
