type SortEvent = CustomEvent<{ oldIndex: number; newIndex: number }>

export const readSort = (event: SortEvent) => {
	const { oldIndex, newIndex } = event.detail
	const list = event.currentTarget as HTMLElement
	// Zest moves the element on drop. Restore its position before Svelte reconciles the keyed list.
	const movedRow = list.children[newIndex]
	const otherRows = Array.from(list.children).filter((row) => row !== movedRow)
	if (movedRow) list.insertBefore(movedRow, otherRows[oldIndex] ?? null)
	return { oldIndex, newIndex }
}
