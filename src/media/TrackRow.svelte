<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { CatalogTrackT } from '../data/types'
	import Artwork from '../parts/Artwork.svelte'
	import { formatDuration } from '../parts/format-media'
	import Icon from '../parts/Icon.svelte'
	import VisibilityBadge from '../parts/VisibilityBadge.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { buildTrackPath } from '../routing/routes'
	import { viewport } from '../shell/viewport.svelte'
	import PlayButton from './PlayButton.svelte'
	import { player } from './player'
	import type { TrackT } from './player'

	type TrackRowPropsT = {
		track: CatalogTrackT
		queue: TrackT[]
		hasHandle?: boolean
		children?: Snippet
	}

	// Press anywhere on the row to play. The title opens
	// the track's page.
	const props: TrackRowPropsT = $props()
	const track = $derived(props.track)
	const isCurrent = $derived($player.track?.id === track.id)
	const canPlay = $derived(track.src !== '')
	const href = $derived(buildPageHref(buildTrackPath(track.artistSlug, track.slug)))
	const controlTags = ['Z-BUTTON', 'Z-LINK', 'Z-MENU']

	const handleRowClick = (event: MouseEvent) => {
		const isOnControl = event.composedPath().some((entry) => entry instanceof Element && controlTags.includes(entry.tagName))
		if (canPlay && !isOnControl) player.playTrack(track, props.queue)
	}
</script>

<z-list-row is-clickable={canPlay} onclick={handleRowClick}>
	<z-row gap="2" aligns-y="center">
		{#if props.hasHandle}
			<z-button class="drag-handle" kind="ghost" size="xs" is-icon aria-label={`Drag to reorder ${track.title}`}>
				<Icon name="dots-six-vertical" size="sm" />
			</z-button>
		{/if}
		<PlayButton {track} queue={props.queue} />
		<Artwork src={track.artwork} width="40px" />
	</z-row>
	<z-column>
		<z-link {href} tone="primary">{track.title}</z-link>
		<z-text tag="span" size="sm" color="muted">{track.artist}</z-text>
	</z-column>
	<VisibilityBadge visibility={track.visibility} />
	{#if track.duration && !viewport.isCompact}
		<z-text tag="span" size="sm" color={isCurrent ? 'strong' : 'muted'}>{formatDuration(track.duration)}</z-text>
	{/if}
	{@render props.children?.()}
</z-list-row>
