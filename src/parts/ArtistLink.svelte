<script lang="ts">
	import type { ArtistT } from '../data/types'
	import { buildPageHref } from '../routing/page-href'
	import { buildArtistPath } from '../routing/routes'

	const props: { artist: ArtistT } = $props()
	const href = $derived(buildPageHref(buildArtistPath(props.artist.slug)))
</script>

<z-link {href} tone="primary">
	<z-avatar size="xs" name={props.artist.name} src={props.artist.avatarUrl}></z-avatar>
	{props.artist.name}
</z-link>
