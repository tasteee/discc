<script lang="ts">
	import type { ArtistT, CatalogTrackT } from '../data/types'
	import { openAddToPlaylist, openEditTrack } from '../owner/owner-dialogs.svelte'
	import { formatDuration } from '../parts/format-media'
	import IconButton from '../parts/IconButton.svelte'
	import MediaHeader from '../parts/MediaHeader.svelte'
	import Section from '../parts/Section.svelte'
	import ShareButton from '../parts/ShareButton.svelte'
	import TrackList from '../parts/TrackList.svelte'
	import Trail from '../parts/Trail.svelte'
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
	const moreTitle = $derived(props.isOwner ? 'More of your tracks' : `More from ${props.artist.name}`)
	const handleEdit = () => openEditTrack(track)
	const handleAdd = () => openAddToPlaylist(track)
</script>

{#snippet actions()}
	{#if props.isOwner}
		<IconButton icon="pencil-simple" label="Edit track" onClick={handleEdit} />
		<IconButton icon="playlist" label="Add to playlist" onClick={handleAdd} />
	{/if}
	{#if !isPrivate}
		<ShareButton target={buildTrackShare(track)} />
	{/if}
{/snippet}

{#snippet trail()}
	<Trail artist={props.artist} />
{/snippet}

<Page title={`${track.title} · ${props.artist.name}`}>
	<MediaHeader title={track.title} image={track.artwork} {track} {queue} description={track.description} visibility={track.visibility} {facts} {trail} {actions} />
	{#if isPrivate}
		<z-callout heading="Only you can open this page">Change who can listen in Edit to share it.</z-callout>
	{/if}
	{#if hasMore}
		<Section title={moreTitle}>
			<TrackList tracks={props.moreTracks} pageArtistSlug={props.artist.slug} />
		</Section>
	{/if}
</Page>
