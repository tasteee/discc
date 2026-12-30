<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import { player } from './player'
	import type { TrackT } from './player'

	// Only for the embed, which is one track and nothing else.
	// In the app, pressing a track plays it.
	const props: { track: TrackT } = $props()
	const isPlaying = $derived($player.track?.id === props.track.id && ($player.isPlaying || $player.isLoading))
	const label = $derived(`${isPlaying ? 'Pause' : 'Play'} ${props.track.title}`)
	const handleClick = () => player.playTrack(props.track)
</script>

<z-button is-icon tone="secondary" is-disabled={!props.track.src} aria-label={label} onclick={handleClick}>
	<Icon name={isPlaying ? 'pause' : 'play'} size="sm" />
</z-button>
