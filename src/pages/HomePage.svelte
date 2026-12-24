<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import ArtistPortraits from '../parts/ArtistPortraits.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { isGitHubPages } from '../routing/page-href'
	import { navigate } from '../routing/router.svelte'
	import { buildArtistPath, studioPath } from '../routing/routes'
	import { demoArtists } from '../data/demo-catalog'

	const signInPath = '/signin'
	const isSignedIn = $derived(studio.status === 'ready')
	const signedInPath = $derived(isSignedIn ? studioPath : signInPath)
	const actionPath = $derived(isGitHubPages ? buildArtistPath(demoArtists[0].slug) : signedInPath)
	const signedInLabel = $derived(isSignedIn ? 'Go to your page' : 'Sign up for free')
	const actionLabel = $derived(isGitHubPages ? 'See an example' : signedInLabel)
	const handleAction = () => navigate(actionPath)

	$effect(() => {
		document.title = 'tracks'
	})
</script>

<z-container size="1200px" gutter="4">
	<z-grid min-height="100%" rows="auto 1fr" padding-y="4">
		<SiteHeader>
			{#snippet end()}
				{#if !isSignedIn && !isGitHubPages}
					<z-link href={signInPath} size="sm" tone="primary">Sign in</z-link>
				{/if}
			{/snippet}
		</SiteHeader>

		<z-center does-center-text padding-y="12">
			<z-column gap="5" aligns-x="center">
				<z-box max-width="54rem"><z-display>A quiet place for your music.</z-display></z-box>

				<ArtistPortraits />

				<z-column gap="2" max-width="30rem">
					<z-text size="lg">Upload your music for free and share it with a link.</z-text>
					<z-text size="lg" color="muted">No ads. No sign-up or app for listeners. Only your music plays on your page.</z-text>
				</z-column>

				<z-button size="lg" onclick={handleAction}>{actionLabel}</z-button>
			</z-column>
		</z-center>
	</z-grid>
</z-container>
