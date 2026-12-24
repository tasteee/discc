<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import PlayButton from '../media/PlayButton.svelte'
	import { formatDuration } from '../parts/format-media'
	import { getPlaylistPage } from '../data/catalog'
	import { sharePage } from '../data/share-page'
	import type { PlaylistPageT } from '../data/types'
	import ArtistChip from '../parts/ArtistChip.svelte'
	import LoadingPage from '../parts/LoadingPage.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import { formatTrackCount } from '../parts/format-count'
	import TrackList from '../parts/TrackList.svelte'
	import { checkIsOwnSlug, findOwnPlaylistBySlug, studio } from '../data/studio.svelte'
	import OwnPlaylistView from '../owner/OwnPlaylistView.svelte'
	import NotFoundPage from './NotFoundPage.svelte'

	type PlaylistPagePropsT = {
		artistSlug: string
		playlistSlug: string
	}

	const props: PlaylistPagePropsT = $props()
	const isCheckingOwner = $derived(studio.status === 'loading')
	const isOwnPage = $derived(checkIsOwnSlug(props.artistSlug))
	const ownPlaylist = $derived(isOwnPage ? findOwnPlaylistBySlug(props.playlistSlug) : undefined)
	const pageRequest = $derived(getPlaylistPage(props.artistSlug, props.playlistSlug))

	const buildSummary = (page: PlaylistPageT): string => {
		const durations = page.tracks.map((track) => track.duration ?? 0)
		const totalSeconds = durations.reduce((sum, seconds) => sum + seconds, 0)
		return `${formatTrackCount(page.tracks.length)} · ${formatDuration(totalSeconds)}`
	}

	const handleShare = () => sharePage(props.playlistSlug)
</script>

{#if isCheckingOwner}
	<LoadingPage />
{:else if ownPlaylist && studio.artist}
	<OwnPlaylistView artist={studio.artist} playlist={ownPlaylist} />
{:else}
{#await pageRequest}
	<LoadingPage />
{:then page}
	{#if page}
		{const hasDescription = $derived(page.playlist.description !== '')}
		<div class="app-page">
			<SiteHeader />
			<div class="playlist-head">
				<z-image class="playlist-cover" src={page.playlist.coverUrl} alt="" radius="lg" is-eager></z-image>
				<div class="playlist-titles">
					<span class="section-label">Playlist</span>
					<z-heading tag="h1" size="xl">{page.playlist.name}</z-heading>
					<ArtistChip artist={page.artist} />
					<span class="numeric muted">{buildSummary(page)}</span>
				</div>
			</div>
			{#if hasDescription}
				<z-text color="muted">{page.playlist.description}</z-text>
			{/if}
			<z-row gap="3" aligns-y="center">
				<PlayButton queue={page.tracks} />
				<z-button kind="soft" is-icon class="round-button" aria-label="Share" onclick={handleShare}>
					<Icon name="share-fat" />
				</z-button>
			</z-row>
			<TrackList tracks={page.tracks} />
		</div>
	{:else}
		<NotFoundPage />
	{/if}
{/await}
{/if}
