<script lang="ts">
	import { checkIsOwnSlug, studio } from '../data/studio.svelte'
	import type { PlaylistT } from '../data/types'
	import { buildPageHref } from '../routing/page-href'
	import { buildPlaylistPath } from '../routing/routes'
	import { formatTrackCount } from './format-count'
	import Icon from './Icon.svelte'
	import VisibilityBadge from './VisibilityBadge.svelte'

	type PlaylistShelfPropsT = {
		artistName: string
		playlists: PlaylistT[]
	}

	// An artist's playlists in two groups: their own music,
	// then their picks of other artists' songs. One group
	// alone shows without a heading.
	const props: PlaylistShelfPropsT = $props()

	// Your own are worked out here, so a playlist moves the
	// moment you add someone else's song.
	const ownTrackIds = $derived(new Set(studio.tracks.map((track) => track.id)))

	const checkIsPick = (playlist: PlaylistT) => {
		if (!checkIsOwnSlug(playlist.artistSlug)) return playlist.hasGuests
		return playlist.trackIds.some((trackId) => !ownTrackIds.has(trackId))
	}

	const pickPlaylists = $derived(props.playlists.filter(checkIsPick))
	const ownPlaylists = $derived(props.playlists.filter((playlist) => !checkIsPick(playlist)))

	const groups = $derived([
		{ heading: `By ${props.artistName}`, playlists: ownPlaylists },
		{ heading: 'Picks', playlists: pickPlaylists }
	].filter((group) => group.playlists.length > 0))

	const hasHeadings = $derived(groups.length > 1)
	const buildHref = (playlist: PlaylistT) => buildPageHref(buildPlaylistPath(playlist.artistSlug, playlist.slug))
</script>

<z-column gap="6">
	{#each groups as group (group.heading)}
		<z-column gap="3">
			{#if hasHeadings}
				<z-text tag="h2" size="sm" weight={600}>{group.heading}</z-text>
			{/if}
			<z-grid columns="2" small-columns="4" large-columns="5" gap="4">
				{#each group.playlists as playlist (playlist.id)}
					<z-column gap="2">
						<a href={buildHref(playlist)} tabindex="-1" aria-hidden="true">
							<z-image src={playlist.coverUrl} alt="" ratio="1">
								<Icon slot="fallback" name="playlist" />
							</z-image>
						</a>
						<z-column>
							<z-link href={buildHref(playlist)} tone="primary">{playlist.name}</z-link>
							<z-row gap="2" aligns-y="center">
								<z-text tag="span" size="sm" color="muted">{formatTrackCount(playlist.trackIds.length)}</z-text>
								<VisibilityBadge visibility={playlist.visibility} />
							</z-row>
						</z-column>
					</z-column>
				{/each}
			</z-grid>
		</z-column>
	{/each}
</z-column>
