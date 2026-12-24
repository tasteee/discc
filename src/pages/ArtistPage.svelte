<script lang="ts">
	import { getArtistPage } from '../data/catalog'
	import { checkIsOwnSlug, studio } from '../data/studio.svelte'
	import PageFailure from '../shell/PageFailure.svelte'
	import PageSkeleton from '../shell/PageSkeleton.svelte'
	import ArtistView from '../views/ArtistView.svelte'
	import NotFoundPage from './NotFoundPage.svelte'

	const props: { artistSlug: string } = $props()
	const isCheckingOwner = $derived(studio.status === 'loading')
	const ownArtist = $derived(checkIsOwnSlug(props.artistSlug) ? studio.artist : null)
	const pageRequest = $derived(getArtistPage(props.artistSlug))
</script>

{#if isCheckingOwner}
	<PageSkeleton />
{:else if ownArtist}
	<ArtistView artist={ownArtist} tracks={studio.tracks} playlists={studio.playlists} isOwner />
{:else}
	{#await pageRequest}
		<PageSkeleton />
	{:then page}
		{#if page}
			<ArtistView artist={page.artist} tracks={page.tracks} playlists={page.playlists} />
		{:else}
			<NotFoundPage />
		{/if}
	{:catch}
		<PageFailure />
	{/await}
{/if}
