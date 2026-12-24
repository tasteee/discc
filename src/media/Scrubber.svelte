<script lang="ts">
	import { formatDuration } from '../parts/format-media'

	let {
		value = 0,
		max = 0,
		buffered = 0,
		disabled = false,
		time = 'below',
		class: className = '',
		onSeek
	}: {
		value?: number
		max?: number
		buffered?: number
		disabled?: boolean
		time?: 'below' | 'sides'
		class?: string
		onSeek: (seconds: number) => void
	} = $props()

	const percentage = (seconds: number) => max > 0 ? `${Math.min(100, Math.max(0, seconds / max * 100))}%` : '0%'
</script>

<div class={['scrubber', className, { sides: time === 'sides' }]}>
	<span class="numeric muted elapsed">{formatDuration(value)}</span>
	<input
		type="range"
		aria-label="Playback position"
		aria-valuetext={`${formatDuration(value)} of ${formatDuration(max)}`}
		min="0"
		max={max || 1}
		step="any"
		{value}
		disabled={disabled || max <= 0}
		style:--played={percentage(value)}
		style:--buffered={percentage(buffered)}
		oninput={(event) => onSeek(event.currentTarget.valueAsNumber)}
	/>
	<span class="numeric muted total">{formatDuration(max)}</span>
</div>

<style>
	.scrubber {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: var(--space-1) var(--space-2);
		align-items: center;
		min-width: 0;
	}

	input {
		appearance: none;
		grid-column: 1 / -1;
		grid-row: 1;
		width: 100%;
		height: 1rem;
		margin: 0;
		background: transparent;
		cursor: pointer;
		touch-action: pan-y;
	}

	input:disabled {
		cursor: default;
	}

	input::-webkit-slider-runnable-track {
		height: 4px;
		border-radius: var(--radius-full);
		background: linear-gradient(to right, var(--text-primary) 0 var(--played), var(--border-strong) var(--played) var(--buffered), var(--surface-strong) var(--buffered) 100%);
	}

	input::-webkit-slider-thumb {
		appearance: none;
		width: 12px;
		height: 12px;
		margin-top: -4px;
		border-radius: var(--radius-full);
		background: var(--text-primary);
	}

	input::-moz-range-track {
		height: 4px;
		border-radius: var(--radius-full);
		background: var(--surface-strong);
	}

	input::-moz-range-progress {
		height: 4px;
		background: var(--text-primary);
	}

	input::-moz-range-thumb {
		width: 12px;
		height: 12px;
		border: 0;
		background: var(--text-primary);
	}

	.elapsed {
		grid-column: 1;
		grid-row: 2;
	}

	.total {
		grid-column: 3;
		grid-row: 2;
	}

	.sides input {
		grid-column: 2;
	}

	.sides span {
		grid-row: 1;
	}
</style>
