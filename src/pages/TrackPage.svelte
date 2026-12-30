<script lang="ts">
	import { getTrackPage } from '../data/catalog'
	import { pickMoreTracks } from '../data/more-tracks'
	import { checkIsOwnSlug, findOwnTrackBySlug, studio } from '../data/studio.svelte'
	import PageFailure from '../shell/PageFailure.svelte'
	import TrackView from '../views/TrackView.svelte'
	import NotFoundPage from './NotFoundPage.svelte'

	const props: { artistSlug: string; trackSlug: string } = $props()
	const isCheckingOwner = $derived(studio.status === 'loading')
	const isOwnPage = $derived(checkIsOwnSlug(props.artistSlug))
	const ownTrack = $derived(isOwnPage ? findOwnTrackBySlug(props.trackSlug) : undefined)
	const ownOtherTracks = $derived(ownTrack ? pickMoreTracks(studio.tracks, ownTrack) : [])
	const pageRequest = $derived(getTrackPage(props.artistSlug, props.trackSlug))
</script>

{#snippet loading()}
	<div class="track-loading" data-theme="dark" role="status" aria-label="Loading track">
		<z-spinner></z-spinner>
	</div>
{/snippet}

{#if isCheckingOwner}
	{@render loading()}
{:else if ownTrack && studio.artist}
	<TrackView artist={studio.artist} track={ownTrack} moreTracks={ownOtherTracks} isOwner />
{:else}
	{#await pageRequest}
		{@render loading()}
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

<style>
	.track-loading {
		display: grid;
		place-items: center;
		min-height: 100dvh;
		background: #101014;
	}
</style>
