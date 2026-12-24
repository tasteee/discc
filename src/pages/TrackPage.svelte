<script lang="ts">
	import { getTrackPage } from '../data/catalog'
	import { checkIsOwnSlug, findOwnTrackBySlug, studio } from '../data/studio.svelte'
	import PageFailure from '../shell/PageFailure.svelte'
	import PageSkeleton from '../shell/PageSkeleton.svelte'
	import TrackView from '../views/TrackView.svelte'
	import NotFoundPage from './NotFoundPage.svelte'

	const props: { artistSlug: string; trackSlug: string } = $props()
	const moreTracksCount = 3
	const isCheckingOwner = $derived(studio.status === 'loading')
	const isOwnPage = $derived(checkIsOwnSlug(props.artistSlug))
	const ownTrack = $derived(isOwnPage ? findOwnTrackBySlug(props.trackSlug) : undefined)
	const ownOtherTracks = $derived(studio.tracks.filter((track) => track.id !== ownTrack?.id).slice(0, moreTracksCount))
	const pageRequest = $derived(getTrackPage(props.artistSlug, props.trackSlug))
</script>

{#if isCheckingOwner}
	<PageSkeleton />
{:else if ownTrack && studio.artist}
	<TrackView artist={studio.artist} track={ownTrack} moreTracks={ownOtherTracks} isOwner />
{:else}
	{#await pageRequest}
		<PageSkeleton />
	{:then page}
		{#if page}
			<TrackView artist={page.artist} track={page.track} moreTracks={page.moreTracks} />
		{:else}
			<NotFoundPage />
		{/if}
	{:catch}
		<PageFailure />
	{/await}
{/if}
