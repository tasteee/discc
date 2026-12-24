<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import PlayButton from '../media/PlayButton.svelte'
	import { getArtistPage } from '../data/catalog'
	import { sharePage } from '../data/share-page'
	import type { ArtistPageT } from '../data/types'
	import LoadingPage from '../parts/LoadingPage.svelte'
	import SiteHeader from '../parts/SiteHeader.svelte'
	import FollowButton from '../parts/FollowButton.svelte'
	import { formatPlaylistCount, formatTrackCount } from '../parts/format-count'
	import PlaylistShelf from '../parts/PlaylistShelf.svelte'
	import TrackList from '../parts/TrackList.svelte'
	import { checkIsOwnSlug, studio } from '../data/studio.svelte'
	import OwnArtistView from '../owner/OwnArtistView.svelte'
	import NotFoundPage from './NotFoundPage.svelte'

	type ArtistPagePropsT = {
		artistSlug: string
	}

	type TabT = 'tracks' | 'playlists'

	const props: ArtistPagePropsT = $props()
	// Your own page shows manage controls. Everyone else's
	// is the public page.
	const isCheckingOwner = $derived(studio.status === 'loading')
	const ownArtist = $derived(checkIsOwnSlug(props.artistSlug) ? studio.artist : null)
	const pageRequest = $derived(getArtistPage(props.artistSlug))
	let selectedTab = $state<TabT>('tracks')

	const handleTabChange = (event: Event) => {
		const segmented = event.currentTarget as HTMLElement & { value: TabT }
		selectedTab = segmented.value
	}

	const handleShare = () => sharePage(props.artistSlug)

	const getCountLabel = (page: ArtistPageT): string => {
		const isTracks = selectedTab === 'tracks'
		if (isTracks) return formatTrackCount(page.tracks.length)
		return formatPlaylistCount(page.playlists.length)
	}
</script>

{#if isCheckingOwner}
	<LoadingPage />
{:else if ownArtist}
	<OwnArtistView artist={ownArtist} />
{:else}
{#await pageRequest}
	<LoadingPage />
{:then page}
	{#if page}
		{const isTracksTab = $derived(selectedTab === 'tracks')}
		{const hasPlaylists = $derived(page.playlists.length > 0)}
		{const hasTracks = $derived(page.tracks.length > 0)}
		<div class="app-page">
			<SiteHeader />
			<div class="profile-header">
				<z-image src={page.artist.headerUrl} alt="" ratio="4 / 1" radius="lg" is-eager></z-image>
			</div>
			<div class="profile-layout">
				<div class="profile-intro">
					<span class="profile-avatar-ring">
						<z-avatar size="lg" name={page.artist.name} src={page.artist.avatarUrl}></z-avatar>
					</span>
					<z-heading tag="h1" size="xxl">{page.artist.name}</z-heading>
					<z-text>{page.artist.bio}</z-text>
					<div class="profile-links">
						{#each page.artist.links as link (link.url)}
							<a class="profile-link" href={link.url} target="_blank" rel="noopener noreferrer">
								<Icon name="link" size="sm" />
								{link.label}
							</a>
						{/each}
					</div>
					<div class="profile-actions">
						<PlayButton queue={page.tracks} />
						<z-button kind="soft" is-icon class="round-button" aria-label="Share" onclick={handleShare}>
							<Icon name="share-fat" />
						</z-button>
						<FollowButton artist={page.artist} />
					</div>
				</div>
				<div class="profile-body">
					<div class="manage-row">
						<z-toggle-button-group value={[selectedTab]} onchange={handleTabChange}>
							<z-toggle-button-group-item value="tracks">Tracks</z-toggle-button-group-item>
							<z-toggle-button-group-item value="playlists">Playlists</z-toggle-button-group-item>
						</z-toggle-button-group>
						<span class="numeric muted">{getCountLabel(page)}</span>
					</div>
					{#if isTracksTab}
						{#if hasTracks}
							<TrackList tracks={page.tracks} />
						{:else}
							<z-empty-state heading="No tracks yet">
								<span slot="icon"><Icon name="music-notes" /></span>
								New music from {page.artist.name} shows up here.
							</z-empty-state>
						{/if}
					{:else if hasPlaylists}
						<PlaylistShelf artistName={page.artist.name} playlists={page.playlists} />
					{:else}
						<z-empty-state heading="No playlists yet">
							<span slot="icon"><Icon name="list" /></span>
							Playlists from {page.artist.name} show up here.
						</z-empty-state>
					{/if}
				</div>
			</div>
		</div>
	{:else}
		<NotFoundPage />
	{/if}
{/await}
{/if}
