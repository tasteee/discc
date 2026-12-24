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
	import { player } from './player'
	import type { TrackT } from './player'

	type TrackRowPropsT = {
		track: CatalogTrackT
		queue: TrackT[]
		position: number
		doesShowArtist?: boolean
		doesShowGenre?: boolean
		hasHandle?: boolean
		menu?: Snippet
	}

	// Press anywhere on the row to play. The title opens the
	// track's page. The number turns into play on hover.
	const props: TrackRowPropsT = $props()
	const track = $derived(props.track)
	let isHovered = $state(false)
	let hasFocus = $state(false)
	const isActive = $derived(isHovered || hasFocus)
	const isCurrent = $derived($player.track?.id === track.id)
	const isPlaying = $derived(isCurrent && $player.isPlaying)
	const canPlay = $derived(track.src !== '')
	const href = $derived(buildPageHref(buildTrackPath(track.artistSlug, track.slug)))
	const playLabel = $derived(`${isPlaying ? 'Pause' : 'Play'} ${track.title}`)
	const controlTags = ['Z-BUTTON', 'A', 'Z-MENU']

	const columns = $derived([
		'32px 36px minmax(0, 1fr)',
		props.doesShowGenre ? 'minmax(0, 10rem)' : '',
		viewport.isCompact ? 'auto' : '5rem 2.5rem',
		props.hasHandle ? '28px' : '',
		props.menu ? '28px' : ''
	].join(' '))

	const handlePlay = () => player.playTrack(track, props.queue)

	const handleEnter = (event: PointerEvent) => (isHovered = event.pointerType === 'mouse')
	const handleLeave = () => (isHovered = false)
	const handleFocusIn = (event: FocusEvent) => (hasFocus = event.target instanceof Element && event.target.matches(':focus-visible'))
	const handleFocusOut = () => (hasFocus = false)

	const handlePress = (event: MouseEvent) => {
		const isOnControl = event.composedPath().some((entry) => entry instanceof Element && controlTags.includes(entry.tagName))
		if (canPlay && !isOnControl) handlePlay()
	}
</script>

<!-- One element per row, so dragging moves its line too. -->
<z-box>
	{#if props.position > 1}
		<z-line></z-line>
	{/if}
	<z-list-row
		is-clickable={canPlay}
		onpointerenter={handleEnter}
		onpointerleave={handleLeave}
		onfocusin={handleFocusIn}
		onfocusout={handleFocusOut}
		onclick={handlePress}
	>
		<z-grid {columns} gap="3" aligns-y="center">
			<z-button kind="ghost" size="sm" is-icon is-disabled={!canPlay} aria-label={playLabel} onclick={handlePlay}>
				{#if isActive || isCurrent}
					<Icon name={isPlaying ? 'pause' : 'play'} size="sm" />
				{:else}
					<z-text tag="span" size="sm" color="muted">{props.position}</z-text>
				{/if}
			</z-button>
			<Artwork src={track.artwork} width="36px" />
			<z-column>
				<z-link {href} tone={isCurrent ? 'secondary' : 'primary'}>{track.title}</z-link>
				{#if props.doesShowArtist}
					<z-text tag="span" size="xs" color="muted">{track.artist}</z-text>
				{/if}
			</z-column>
			{#if props.doesShowGenre}
				<z-text tag="span" size="sm" color="muted">{track.genre}</z-text>
			{/if}
			<z-row aligns-x="end"><VisibilityBadge visibility={track.visibility} /></z-row>
			{#if !viewport.isCompact}
				<z-row aligns-x="end">
					<z-text tag="span" size="sm" color="muted">{track.duration ? formatDuration(track.duration) : ''}</z-text>
				</z-row>
			{/if}
			{#if props.hasHandle}
				<z-box>
					{#if isActive}
						<z-button class="drag-handle" kind="ghost" size="xs" is-icon aria-label={`Drag to reorder ${track.title}`}>
							<Icon name="dots-six-vertical" size="sm" />
						</z-button>
					{/if}
				</z-box>
			{/if}
			{@render props.menu?.()}
		</z-grid>
	</z-list-row>
</z-box>
