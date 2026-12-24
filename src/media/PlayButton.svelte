<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import { player } from './player'
	import type { TrackT } from './player'

	type PlayButtonPropsT = {
		track?: TrackT
		queue?: TrackT[]
		// The page's main action always says "Play", since the
		// player bar is where you pause. Rows show the icon.
		hasLabel?: boolean
	}

	const props: PlayButtonPropsT = $props()
	const queue = $derived(props.queue ?? [])
	const startTrack = $derived(props.track ?? queue[0])
	const activeTrack = $derived($player.track)
	const isOurs = $derived(activeTrack !== undefined && (
		activeTrack.id === startTrack?.id || (!props.track && queue.some((entry) => entry.id === activeTrack.id))
	))
	const isPlaying = $derived(isOurs && $player.isPlaying)
	const label = $derived(isPlaying ? 'Pause' : 'Play')
	const icon = $derived(isPlaying ? 'pause' : 'play')
	const isDisabled = $derived(!startTrack?.src)

	const playFromTop = () => {
		if (startTrack && activeTrack?.id === startTrack.id) player.seek(0)
		else if (startTrack) player.playTrack(startTrack, queue.length > 0 ? queue : undefined)
	}

	const handleClick = () => {
		if (isPlaying && props.hasLabel) playFromTop()
		else if (isPlaying) player.pause()
		else if (activeTrack && isOurs) player.playTrack(activeTrack, queue.length > 0 ? queue : undefined)
		else if (startTrack) player.playTrack(startTrack, queue.length > 0 ? queue : undefined)
	}
</script>

{#if props.hasLabel}
	<z-button tone="secondary" is-disabled={isDisabled} onclick={handleClick}>
		<Icon slot="start" name="play" size="sm" />
		Play
	</z-button>
{:else}
	<z-button
		is-icon
		size="sm"
		kind={isOurs ? 'solid' : 'ghost'}
		is-disabled={isDisabled}
		aria-label={`${label} ${startTrack?.title ?? ''}`}
		onclick={handleClick}
	>
		<Icon name={icon} size="sm" />
	</z-button>
{/if}
