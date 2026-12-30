<script lang="ts">
	import { ensureStudio, studio } from './data/studio.svelte'
	import OwnerDialogs from './owner/OwnerDialogs.svelte'
	import ArtistPage from './pages/ArtistPage.svelte'
	import EmbedTrackPage from './pages/EmbedTrackPage.svelte'
	import HomePage from './pages/HomePage.svelte'
	import NotFoundPage from './pages/NotFoundPage.svelte'
	import PlaylistPage from './pages/PlaylistPage.svelte'
	import SignInPage from './pages/SignInPage.svelte'
	import StudioPage from './pages/StudioPage.svelte'
	import TrackPage from './pages/TrackPage.svelte'
	import { isGitHubPages } from './routing/page-href'
	import { router } from './routing/router.svelte'
	import ShareDialog from './share/ShareDialog.svelte'
	import Shell from './shell/Shell.svelte'
	import { theme } from './shell/theme.svelte'

	// An embed is a bare player inside someone's page, so
	// it gets no shell or sign-in check.
	const isEmbed = $derived(router.route.kind === 'embed-track')
	const isSignedInArtist = $derived(studio.status === 'ready')

	$effect(() => {
		if (!isEmbed) ensureStudio()
	})

	$effect(() => {
		document.documentElement.dataset.theme = theme.current
	})
</script>

{#if router.route.kind === 'embed-track'}
	<EmbedTrackPage artistSlug={router.route.artistSlug} trackSlug={router.route.trackSlug} />
{:else}
	<Shell>
		{#if router.route.kind === 'home'}
			<HomePage />
		{:else if router.route.kind === 'artist'}
			<ArtistPage artistSlug={router.route.artistSlug} />
		{:else if router.route.kind === 'track'}
			<TrackPage artistSlug={router.route.artistSlug} trackSlug={router.route.trackSlug} />
		{:else if router.route.kind === 'playlist'}
			<PlaylistPage artistSlug={router.route.artistSlug} playlistSlug={router.route.playlistSlug} />
		{:else if !isGitHubPages && router.route.kind === 'signin'}
			<SignInPage />
		{:else if !isGitHubPages && router.route.kind === 'studio'}
			<StudioPage />
		{:else}
			<NotFoundPage />
		{/if}
	</Shell>
	<ShareDialog />
	{#if isSignedInArtist}
		<OwnerDialogs />
	{/if}
{/if}

<z-toaster position="top-center" max-visible={3}></z-toaster>

<style>
	:global(:root) {
		/* Match the artist header's 10px Zest corners at 176px, at every scale. */
		--artist-photo-radius: calc(100% * 10 / 176);
	}

	:global(z-avatar[is-square]) {
		--z-avatar-radius: var(--artist-photo-radius);
	}
</style>
