<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'

	const handleBack = () => history.back()
</script>

<div class="app-page">
	<SiteHeader />
	<z-empty-state heading="Nothing here">
		<span slot="icon"><Icon name="music-notes" /></span>
		This link may be old, or the track was made private.
		<z-button class="empty-action" kind="soft" onclick={handleBack}>Go back</z-button>
	</z-empty-state>
</div>
