<script lang="ts">
	import Icon from '../parts/Icon.svelte'

	let {
		title,
		index,
		count,
		onMove
	}: { title: string; index: number; count: number; onMove: (from: number, to: number) => void } = $props()

	const handleKeydown = (event: KeyboardEvent) => {
		if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
		event.preventDefault()
		const nextIndex = index + (event.key === 'ArrowUp' ? -1 : 1)
		if (nextIndex >= 0 && nextIndex < count) onMove(index, nextIndex)
	}
</script>

<button
	class="drag-handle"
	type="button"
	aria-label={`Reorder ${title}. Use the Up and Down arrow keys to move this track.`}
	aria-keyshortcuts="ArrowUp ArrowDown"
	onkeydown={handleKeydown}
>
	<Icon name="dots-six-vertical" size="sm" />
</button>

<style>
	.drag-handle {
		display: inline-flex;
		align-items: center;
		min-height: var(--control-height-sm);
		padding: 0 var(--space-1);
		border: none;
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--text-secondary);
		cursor: grab;
		touch-action: none;
	}
</style>
