<script lang="ts">
	import Page from './Page.svelte'

	const handleRetry = () => window.location.reload()
</script>

<Page title="Couldn't load this">
	<z-empty-state heading="Couldn't load this" description="Check your connection and try again.">
		<z-button kind="soft" onclick={handleRetry}>Try again</z-button>
	</z-empty-state>
</Page>
