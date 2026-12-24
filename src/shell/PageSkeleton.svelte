<script lang="ts">
	import Page from './Page.svelte'

	// Shaped like the page that's coming, so nothing jumps.
</script>

<Page title="">
	<z-row gap="6" aligns-y="center" stack-below="small">
		<z-skeleton shape="rect" width="176px" height="176px"></z-skeleton>
		<z-column gap="3" width="280px" max-width="100%">
			<z-skeleton shape="text" lines={3}></z-skeleton>
		</z-column>
	</z-row>
	<z-skeleton shape="rect" height="240px"></z-skeleton>
</Page>
