<script lang="ts">
	import type { ArtistT, CatalogTrackT } from '../data/types'
	import { checkIsSignedInArtist } from '../data/viewer.svelte'
	import PlayButton from '../media/PlayButton.svelte'
	import { openEditTrack } from '../owner/owner-dialogs.svelte'
	import ArtistLink from '../parts/ArtistLink.svelte'
	import { formatDuration } from '../parts/format-media'
	import IconButton from '../parts/IconButton.svelte'
	import MediaHeader from '../parts/MediaHeader.svelte'
	import SaveButton from '../parts/SaveButton.svelte'
	import ShareButton from '../parts/ShareButton.svelte'
	import TrackList from '../parts/TrackList.svelte'
	import TrackMenu from '../parts/TrackMenu.svelte'
	import { buildTrackShare } from '../share/share.svelte'
	import Page from '../shell/Page.svelte'

	type TrackViewPropsT = {
		artist: ArtistT
		track: CatalogTrackT
		moreTracks: CatalogTrackT[]
		isOwner?: boolean
	}

	const props: TrackViewPropsT = $props()
	const track = $derived(props.track)
	const isPrivate = $derived(track.visibility === 'private')
	const hasMore = $derived(props.moreTracks.length > 0)
	const facts = $derived([track.genre, track.duration ? formatDuration(track.duration) : ''])
	const queue = $derived([track, ...props.moreTracks])
	const moreLabel = $derived(props.isOwner ? 'More of yours' : `More from ${props.artist.name}`)
	const handleEdit = () => openEditTrack(track)
</script>

{#snippet actions()}
	<PlayButton {track} {queue} hasLabel />
	<SaveButton {track} />
{/snippet}

{#snippet tools()}
	{#if props.isOwner}
		<IconButton icon="pencil-simple" label="Edit track" onClick={handleEdit} />
	{/if}
	{#if !isPrivate}
		<ShareButton target={buildTrackShare(track)} />
	{/if}
	{#if checkIsSignedInArtist()}
		<TrackMenu {track} size="md" />
	{/if}
{/snippet}

{#snippet byline()}
	<ArtistLink artist={props.artist} />
{/snippet}

<Page title={`${track.title} · ${props.artist.name}`}>
	<MediaHeader title={track.title} image={track.artwork} description={track.description} visibility={track.visibility} {facts} {byline} {actions} {tools} />
	{#if isPrivate}
		<z-callout heading="Only you can open this page">Change who can listen in Edit to share it.</z-callout>
	{/if}
	{#if hasMore}
		<z-column gap="4">
			<z-text tag="h2" size="sm" weight={600}>{moreLabel}</z-text>
			<TrackList tracks={props.moreTracks} pageArtistSlug={props.artist.slug} />
		</z-column>
	{/if}
</Page>
