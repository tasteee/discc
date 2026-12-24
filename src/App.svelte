<script lang="ts">
	import { ensureStudio, studio } from './data/studio.svelte'
	import OwnerDialogs from './owner/OwnerDialogs.svelte'
	import ArtistPage from './pages/ArtistPage.svelte'
	import EmbedTrackPage from './pages/EmbedTrackPage.svelte'
	import FollowingPage from './pages/FollowingPage.svelte'
	import HomePage from './pages/HomePage.svelte'
	import NotFoundPage from './pages/NotFoundPage.svelte'
	import PlaylistPage from './pages/PlaylistPage.svelte'
	import SavedPage from './pages/SavedPage.svelte'
	import SignInPage from './pages/SignInPage.svelte'
	import StudioPage from './pages/StudioPage.svelte'
	import TrackPage from './pages/TrackPage.svelte'
	import { isGitHubPages } from './routing/page-href'
	import { router } from './routing/router.svelte'
	import ShareDialog from './share/ShareDialog.svelte'
	import Shell from './shell/Shell.svelte'

	// An embed is a bare player inside someone's page, so
	// it gets no shell or sign-in check.
	const isEmbed = $derived(router.route.kind === 'embed-track')
	const isHome = $derived(router.route.kind === 'home')
	const isSignedInArtist = $derived(studio.status === 'ready')

	$effect(() => {
		if (!isEmbed) ensureStudio()
	})
</script>

{#if router.route.kind === 'embed-track'}
	<EmbedTrackPage artistSlug={router.route.artistSlug} trackSlug={router.route.trackSlug} />
{:else}
	<Shell hasNav={!isHome}>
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
		{:else if !isGitHubPages && router.route.kind === 'following'}
			<FollowingPage />
		{:else if !isGitHubPages && router.route.kind === 'saved'}
			<SavedPage />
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
