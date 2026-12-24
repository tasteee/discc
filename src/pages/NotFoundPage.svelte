<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import { navigate } from '../routing/router.svelte'
	import Page from '../shell/Page.svelte'

	// Someone who opened a dead link has no page to go
	// back to, so this always leads somewhere.
	const handleHome = () => navigate('/')
</script>

<Page title="Nothing here">
	<z-empty-state heading="Nothing here" description="This link may be old, or the music was made private.">
		<Icon slot="icon" name="music-notes" />
		<z-button kind="soft" onclick={handleHome}>Go to tracks</z-button>
	</z-empty-state>
</Page>
