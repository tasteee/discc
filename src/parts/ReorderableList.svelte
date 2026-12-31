<script lang="ts">
	import type { Snippet } from 'svelte'
	import { viewport } from '../shell/viewport.svelte'
	import { attachLongPressReorder, getListScrollViewport, scrollNearEdge } from './list-reorder'

	const props: {
		label: string
		onMove?: (from: number, to: number) => void
		children: Snippet<[boolean]>
	} = $props()

	const hasHandles = $derived(!!props.onMove && viewport.canDrag)
	let list = $state<HTMLElement>()

	$effect(() => {
		if (list && props.onMove) return attachLongPressReorder(list, props.onMove)
	})

	let draggedRow: Element | undefined
	let nodeAfterDragged: Node | null = null
	let lastPointer: PointerEvent | undefined
	let scrollFrame = 0

	const stopScroll = () => {
		cancelAnimationFrame(scrollFrame)
		lastPointer = undefined
	}

	$effect(() => stopScroll)

	const watchPointer = (sortable: HTMLElement) => {
		const listeners = new AbortController()
		const { signal } = listeners
		sortable.addEventListener('pointerdown', (event) => {
			if (event.pointerType === 'touch') event.stopPropagation()
		}, { capture: true, signal })
		sortable.addEventListener('pointermove', (event) => { lastPointer = event }, { signal })
		return () => listeners.abort()
	}

	const handleDragStart = (event: CustomEvent<{ index: number }>) => {
		const sortable = event.currentTarget as HTMLElement
		const scrollViewport = getListScrollViewport(sortable)
		// Zest inserts a placeholder immediately before the dragged row.
		draggedRow = sortable.children[event.detail.index + 1]
		nodeAfterDragged = draggedRow?.nextSibling ?? null
		stopScroll()

		const autoScroll = () => {
			if (lastPointer && scrollNearEdge(scrollViewport, lastPointer.clientY)) {
				sortable.dispatchEvent(new PointerEvent('pointermove', lastPointer))
			}
			scrollFrame = requestAnimationFrame(autoScroll)
		}
		scrollFrame = requestAnimationFrame(autoScroll)
	}

	const handleSort = (event: CustomEvent<{ oldIndex: number; newIndex: number }>) => {
		const sortable = event.currentTarget as HTMLElement
		// Restore the DOM before passing the order to Svelte's keyed each block.
		if (draggedRow) sortable.insertBefore(draggedRow, nodeAfterDragged)
		props.onMove?.(event.detail.oldIndex, event.detail.newIndex)
	}

	const handleEnd = () => {
		stopScroll()
		draggedRow = undefined
		nodeAfterDragged = null
	}
</script>

<z-list is-plain role="list" aria-label={props.label} class={props.onMove ? 'can-reorder' : undefined} bind:this={list}>
	{#if hasHandles}
		<z-sortable
			{@attach watchPointer}
			handle=".drag-handle"
			onstart={handleDragStart}
			onsort={handleSort}
			onend={handleEnd}
		>
			{@render props.children(true)}
		</z-sortable>
	{:else}
		{@render props.children(false)}
	{/if}
</z-list>

<style>
	.can-reorder {
		-webkit-touch-callout: none;
	}

	/* Sortable needs direct children, so this branch supplies the list's dividers. */
	z-sortable > :global(z-list-row + z-list-row) {
		border-top: var(--control-border-width) solid var(--z-list-border-color, var(--border-default));
	}

	z-sortable > :global(z-list-row) {
		touch-action: pan-y;
	}

	z-list :global([data-reordering]) {
		opacity: 0.5;
	}

	z-list :global([data-drop-position='before']) {
		box-shadow: inset 0 2px var(--accent-secondary);
	}

	z-list :global([data-drop-position='after']) {
		box-shadow: inset 0 -2px var(--accent-secondary);
	}
</style>
