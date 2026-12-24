<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import { player } from './player'
	import type { TrackT } from './player'

	type PlayButtonPropsT = {
		track?: TrackT
		queue?: TrackT[]
		// The page's main action says "Play". Rows and
		// players show just the icon.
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

	const handleClick = () => {
		if (isPlaying) player.pause()
		else if (activeTrack && isOurs) player.playTrack(activeTrack, queue.length > 0 ? queue : undefined)
		else if (startTrack) player.playTrack(startTrack, queue.length > 0 ? queue : undefined)
	}
</script>

{#if props.hasLabel}
	<z-button is-disabled={isDisabled} onclick={handleClick}>
		<Icon slot="start" name={icon} size="sm" />
		{label}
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
