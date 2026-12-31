<script lang="ts">
	import type { ArtistT } from '../data/types'
	import { buildPageHref } from '../routing/page-href'
	import { buildArtistPath, buildArtistPlaylistsPath } from '../routing/routes'

	// Whose this is, and the way back to where it's listed.
	const props: { artist: ArtistT; isPlaylist?: boolean } = $props()
	const artistHref = $derived(buildPageHref(buildArtistPath(props.artist.slug)))
	const playlistsHref = $derived(buildPageHref(buildArtistPlaylistsPath(props.artist.slug)))
</script>

<z-row gap="2" aligns-y="center">
	<z-avatar size="xs" name={props.artist.name} src={props.artist.avatarUrl} aria-hidden="true"></z-avatar>
	<z-breadcrumbs>
		<z-breadcrumb-item href={artistHref}>{props.artist.name}</z-breadcrumb-item>
		{#if props.isPlaylist}
			<z-breadcrumb-item href={playlistsHref}>Playlists</z-breadcrumb-item>
		{/if}
	</z-breadcrumbs>
</z-row>
