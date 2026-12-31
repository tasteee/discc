<script lang="ts">
	import { toaster } from '@tasteee/zest/z-toaster'
	import { setPlaylistTracks } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import type { ArtistT, CatalogTrackT, PlaylistT } from '../data/types'
	import { openEditPlaylist, openFillPlaylist } from '../owner/owner-dialogs.svelte'
	import { formatTrackCount } from '../parts/format-count'
	import { formatDuration } from '../parts/format-media'
	import Icon from '../parts/Icon.svelte'
	import IconButton from '../parts/IconButton.svelte'
	import MediaHeader from '../parts/MediaHeader.svelte'
	import Section from '../parts/Section.svelte'
	import ShareButton from '../parts/ShareButton.svelte'
	import TrackList from '../parts/TrackList.svelte'
	import Trail from '../parts/Trail.svelte'
	import { buildPlaylistPath } from '../routing/routes'
	import Page from '../shell/Page.svelte'

	type PlaylistViewPropsT = {
		artist: ArtistT
		playlist: PlaylistT
		tracks: CatalogTrackT[]
		isOwner?: boolean
	}

	const props: PlaylistViewPropsT = $props()
	const playlist = $derived(props.playlist)
	const hasTracks = $derived(props.tracks.length > 0)
	const isPrivate = $derived(playlist.visibility === 'private')
	const totalSeconds = $derived(props.tracks.reduce((sum, track) => sum + (track.duration ?? 0), 0))
	const facts = $derived([formatTrackCount(props.tracks.length), hasTracks ? formatDuration(totalSeconds) : ''])
	const shareTarget = $derived({ title: playlist.name, path: buildPlaylistPath(playlist.artistSlug, playlist.slug) })
	const handleEdit = () => openEditPlaylist(playlist)
	const handleFill = () => openFillPlaylist(playlist)

	const saveTracks = async (tracks: CatalogTrackT[]) => {
		try {
			await setPlaylistTracks(playlist.id, tracks.map((track) => track.id))
		} catch (saveError) {
			toaster.show(`Couldn't update tracks (${getErrorReason(saveError)}).`)
		}
	}

	const handleMove = (fromIndex: number, toIndex: number) => {
		const reordered = [...props.tracks]
		const moved = reordered.splice(fromIndex, 1)
		reordered.splice(toIndex, 0, ...moved)
		saveTracks(reordered)
	}

	const handleRemove = (track: CatalogTrackT) => saveTracks(props.tracks.filter((entry) => entry.id !== track.id))
</script>

{#snippet actions()}
	{#if props.isOwner}
		<IconButton icon="pencil-simple" label="Edit playlist" onClick={handleEdit} />
	{/if}
	{#if !isPrivate}
		<ShareButton target={shareTarget} />
	{/if}
{/snippet}

{#snippet trail()}
	<Trail artist={props.artist} isPlaylist />
{/snippet}

{#snippet add()}
	{#if props.isOwner}
		<IconButton isMain icon="plus" label="Add tracks" onClick={handleFill} />
	{/if}
{/snippet}

<Page title={`${playlist.name} · ${props.artist.name}`} isFixed>
	<MediaHeader fallbackIcon="playlist" title={playlist.name} image={playlist.coverUrl} description={playlist.description} visibility={playlist.visibility} {facts} {trail} {actions} />
	<Section title="Tracks" scrollKey="tracks" action={add}>
		{#if hasTracks}
			<TrackList tracks={props.tracks} pageArtistSlug={playlist.artistSlug} onMove={props.isOwner ? handleMove : undefined} onRemove={props.isOwner ? handleRemove : undefined} />
		{:else if props.isOwner}
			<z-empty-state heading="Nothing in here yet" description="Pick from the tracks on your page.">
				<Icon slot="icon" name="playlist" size="lg" />
				<z-button tone="secondary" onclick={handleFill}>Add tracks</z-button>
			</z-empty-state>
		{:else}
			<z-empty-state heading="Nothing in here yet" description="Check back soon.">
				<Icon slot="icon" name="playlist" size="lg" />
			</z-empty-state>
		{/if}
	</Section>
</Page>
