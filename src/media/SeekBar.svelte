<script lang="ts">
	import { formatDuration } from '../parts/format-media'
	import { player } from './player'

	// The player's time and seek, in whole seconds so the
	// arrow keys step by one.
	const props: { duration?: number; isDisabled?: boolean } = $props()
	const elapsed = $derived(props.isDisabled ? 0 : Math.floor($player.currentTime))
	const length = $derived(Math.floor((props.isDisabled ? props.duration : $player.duration) ?? 0))
	const readout = $derived(`${formatDuration(elapsed)} / ${formatDuration(length)}`)
	const handleInput = (event: CustomEvent<{ value: number }>) => player.seek(event.detail.value)
</script>

<z-slider
	aria-label="Playback position"
	min={0}
	max={Math.max(1, length)}
	value={elapsed}
	is-disabled={props.isDisabled || length === 0}
	oninput={handleInput}
>
	<span slot="value">{readout}</span>
</z-slider>
