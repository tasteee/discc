<script lang="ts">
	import { getPlaylistPage } from '../data/catalog'
	import { checkIsOwnSlug, findOwnPlaylistBySlug, listPlaylistTracks, studio } from '../data/studio.svelte'
	import PageFailure from '../shell/PageFailure.svelte'
	import PageSkeleton from '../shell/PageSkeleton.svelte'
	import PlaylistView from '../views/PlaylistView.svelte'
	import NotFoundPage from './NotFoundPage.svelte'

	const props: { artistSlug: string; playlistSlug: string } = $props()
	const isCheckingOwner = $derived(studio.status === 'loading')
	const isOwnPage = $derived(checkIsOwnSlug(props.artistSlug))
	const ownPlaylist = $derived(isOwnPage ? findOwnPlaylistBySlug(props.playlistSlug) : undefined)
	const pageRequest = $derived(getPlaylistPage(props.artistSlug, props.playlistSlug))
</script>

{#if isCheckingOwner}
	<PageSkeleton />
{:else if ownPlaylist && studio.artist}
	<PlaylistView artist={studio.artist} playlist={ownPlaylist} tracks={listPlaylistTracks(ownPlaylist)} isOwner />
{:else}
	{#await pageRequest}
		<PageSkeleton />
	{:then page}
		{#if page}
			<PlaylistView artist={page.artist} playlist={page.playlist} tracks={page.tracks} />
		{:else}
			<NotFoundPage />
		{/if}
	{:catch}
		<PageFailure />
	{/await}
{/if}
