<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import { player } from './player'
	import type { TrackT } from './player'

	let {
		track,
		queue = [],
		size = 'lg'
	}: { track?: TrackT; queue?: TrackT[]; size?: 'sm' | 'md' | 'lg' } = $props()

	const startTrack = $derived(track ?? queue[0])
	const activeTrack = $derived($player.track)
	const isOurs = $derived(activeTrack !== undefined && (
		activeTrack.id === startTrack?.id || (!track && queue.some((entry) => entry.id === activeTrack.id))
	))
	const isPlaying = $derived(isOurs && $player.isPlaying)

	const handleClick = () => {
		if (isPlaying) player.pause()
		else if (activeTrack && isOurs) player.playTrack(activeTrack, queue)
		else if (startTrack) player.playTrack(startTrack, queue)
	}
</script>

<z-button
	class="round-button"
	is-icon
	is-disabled={!startTrack?.src}
	{size}
	aria-label={isPlaying ? 'Pause' : 'Play'}
	onclick={handleClick}
>
	<Icon name={isPlaying ? 'pause' : 'play'} />
</z-button>
