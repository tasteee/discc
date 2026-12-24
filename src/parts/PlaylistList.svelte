<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { PlaylistT } from '../data/types'
	import { buildPageHref } from '../routing/page-href'
	import { navigate } from '../routing/router.svelte'
	import { buildPlaylistPath } from '../routing/routes'
	import Artwork from './Artwork.svelte'
	import { formatTrackCount } from './format-count'
	import Panel from './Panel.svelte'
	import VisibilityBadge from './VisibilityBadge.svelte'

	type PlaylistListPropsT = {
		title: string
		playlists: PlaylistT[]
		action?: Snippet
	}

	// Press anywhere on a row to open the playlist.
	const props: PlaylistListPropsT = $props()
	const buildPath = (playlist: PlaylistT) => buildPlaylistPath(playlist.artistSlug, playlist.slug)

	const handlePress = (event: MouseEvent, playlist: PlaylistT) => {
		const isOnLink = event.composedPath().some((entry) => entry instanceof HTMLAnchorElement)
		if (!isOnLink) navigate(buildPath(playlist))
	}
</script>

<Panel title={props.title} action={props.action}>
	{#each props.playlists as playlist, index (playlist.id)}
		{#if index > 0}
			<z-line></z-line>
		{/if}
		<z-list-row is-clickable onclick={(event: MouseEvent) => handlePress(event, playlist)}>
			<z-grid columns="40px minmax(0, 1fr) auto" gap="3" aligns-y="center">
				<Artwork src={playlist.coverUrl} width="40px" fallbackIcon="playlist" />
				<z-column>
					<z-link href={buildPageHref(buildPath(playlist))} tone="primary">{playlist.name}</z-link>
					<z-text tag="span" size="sm" color="muted">{formatTrackCount(playlist.trackIds.length)}</z-text>
				</z-column>
				<VisibilityBadge visibility={playlist.visibility} />
			</z-grid>
		</z-list-row>
	{/each}
</Panel>
