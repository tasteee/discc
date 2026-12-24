<script lang="ts">
	import ShareField from '../parts/ShareField.svelte'
	import NowPlaying from '../media/NowPlaying.svelte'
	import { getTrackPage } from '../data/catalog'
	import type { TrackPageT } from '../data/types'
	import ArtistChip from '../parts/ArtistChip.svelte'
	import LoadingPage from '../parts/LoadingPage.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import TrackList from '../parts/TrackList.svelte'
	import { buildArtistPath, buildEmbedTrackPath } from '../routing/routes'
	import SaveButton from '../parts/SaveButton.svelte'
	import { checkIsOwnSlug, findOwnTrackBySlug, studio } from '../data/studio.svelte'
	import OwnTrackView from '../owner/OwnTrackView.svelte'
	import NotFoundPage from './NotFoundPage.svelte'

	type TrackPagePropsT = {
		artistSlug: string
		trackSlug: string
	}

	const props: TrackPagePropsT = $props()
	const isCheckingOwner = $derived(studio.status === 'loading')
	const isOwnPage = $derived(checkIsOwnSlug(props.artistSlug))
	const ownTrack = $derived(isOwnPage ? findOwnTrackBySlug(props.trackSlug) : undefined)
	const pageRequest = $derived(getTrackPage(props.artistSlug, props.trackSlug))

	// Play starts this track, then carries on through the
	// artist's other tracks.
	const buildQueue = (page: TrackPageT) => [page.track, ...page.moreTracks]
	const buildShareUrl = () => window.location.href

	// What an artist pastes into their own site.
	const buildEmbedCode = (page: TrackPageT) => {
		const embedPath = buildEmbedTrackPath(page.artist.slug, page.track.slug)
		const embedUrl = `${window.location.origin}${embedPath}`
		const safeTitle = page.track.title.replace(/"/g, '&quot;')
		return `<iframe src="${embedUrl}" width="100%" height="120" style="border:0;border-radius:12px" allow="autoplay" loading="lazy" title="${safeTitle}"></iframe>`
	}

	const buildMoreLabel = (page: TrackPageT) => `More from ${page.artist.name}`
</script>

{#if isCheckingOwner}
	<LoadingPage />
{:else if ownTrack && studio.artist}
	<OwnTrackView artist={studio.artist} track={ownTrack} />
{:else}
{#await pageRequest}
	<LoadingPage />
{:then page}
	{#if page}
		{const hasDescription = $derived(page.track.description !== '')}
		{const hasMore = $derived(page.moreTracks.length > 0)}
		<div class="app-page">
			<SiteHeader />
			<div class="track-layout">
				<NowPlaying track={page.track} queue={buildQueue(page)} artistHref={buildArtistPath(page.artist.slug)} />
				<aside class="track-side">
					<div class="track-side-head">
						<ArtistChip artist={page.artist} />
						<SaveButton track={page.track} />
					</div>
					{#if hasDescription}
						<z-text color="muted">{page.track.description}</z-text>
					{/if}
					<z-field label="Link">
						<ShareField value={buildShareUrl()} title={page.track.title} />
					</z-field>
					<z-field label="Embed" description="Paste into any website.">
						<z-copy-field aria-label="Embed code" value={buildEmbedCode(page)}></z-copy-field>
					</z-field>
					{#if hasMore}
						<z-column gap="2">
							<span class="section-label">{buildMoreLabel(page)}</span>
							<TrackList tracks={page.moreTracks} />
						</z-column>
					{/if}
				</aside>
			</div>
		</div>
	{:else}
		<NotFoundPage />
	{/if}
{/await}
{/if}
