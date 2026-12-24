<script lang="ts">
	import { formatDuration } from '../parts/format-media'
	import { player } from './player'

	// The player's time and seek, in whole seconds so the
	// arrow keys step by one.
	const props: { duration?: number; isDisabled?: boolean } = $props()
	const elapsed = $derived(props.isDisabled ? 0 : Math.floor($player.currentTime))
	const length = $derived(Math.floor((props.isDisabled ? props.duration : $player.duration) ?? 0))
	const handleInput = (event: CustomEvent<{ value: number }>) => player.seek(event.detail.value)
</script>

<div>
	<z-text tag="span" size="xs" color="muted">{formatDuration(elapsed)}</z-text>
	<z-slider
		tone="secondary"
		aria-label="Playback position"
		min={0}
		max={Math.max(1, length)}
		value={elapsed}
		is-disabled={props.isDisabled || length === 0}
		oninput={handleInput}
	></z-slider>
	<z-text tag="span" size="xs" color="muted">{formatDuration(length)}</z-text>
</div>

<style>
	div {
		display: grid;
		grid-template-columns: 2.25rem minmax(0, 1fr) 2.25rem;
		gap: var(--space-2);
		align-items: center;
		width: 100%;
		font-variant-numeric: tabular-nums;
	}

	z-text:first-child {
		text-align: end;
	}

	/* The times on both sides say it already. */
	z-slider::part(value) {
		display: none;
	}
</style>
