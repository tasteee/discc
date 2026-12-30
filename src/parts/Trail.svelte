<script lang="ts">
	import type { ArtistT } from '../data/types'
	import { buildPageHref } from '../routing/page-href'
	import { buildArtistPath, buildArtistPlaylistsPath } from '../routing/routes'

	// Whose this is, and the way back to where it's listed.
	const props: { artist: ArtistT; isPlaylist?: boolean } = $props()
	const artistHref = $derived(buildPageHref(buildArtistPath(props.artist.slug)))
	const playlistsHref = $derived(buildPageHref(buildArtistPlaylistsPath(props.artist.slug)))
</script>

<nav aria-label="Breadcrumb">
	<z-row gap="2" aligns-y="center">
		<z-avatar is-square size="xs" name={props.artist.name} src={props.artist.avatarUrl} aria-hidden="true"></z-avatar>
		<z-link href={artistHref} tone="primary" underline="hover">{props.artist.name}</z-link>
		{#if props.isPlaylist}
			<z-text tag="span" color="muted" aria-hidden="true">/</z-text>
			<z-link href={playlistsHref} tone="primary" underline="hover">Playlists</z-link>
		{/if}
	</z-row>
</nav>
