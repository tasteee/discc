// Pages scroll inside the shell, so the shell keeps each page's position
// that a browser would normally keep for the window.

const positions = new Map<string, { page: number; lists: Map<string, number> }>()
const restoreWindowMs = 1000
let scroller: HTMLElement | undefined

export const getScrollViewport = (element: Element | undefined) =>
	element?.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]')

const getLists = () => scroller?.querySelectorAll<HTMLElement>('[data-page-scroll]') ?? []

export const setPageScroller = (element: HTMLElement | undefined) => (scroller = element)

export const savePosition = (entryKey: string) => {
	const lists = new Map<string, number>()
	for (const list of getLists()) {
		lists.set(list.dataset.pageScroll!, getScrollViewport(list)?.scrollTop ?? 0)
	}
	positions.set(entryKey, { page: getScrollViewport(scroller)?.scrollTop ?? 0, lists })
}

export const scrollToTop = () => {
	getScrollViewport(scroller)?.scrollTo(0, 0)
	for (const list of getLists()) getScrollViewport(list)?.scrollTo(0, 0)
}

// Back lands where you left. A page still filling in is
// too short at first, so this retries for a moment.
export const restorePosition = (entryKey: string) => {
	const target = positions.get(entryKey)
	if (!target) return scrollToTop()
	const deadline = performance.now() + restoreWindowMs

	const tryRestore = () => {
		const viewport = getScrollViewport(scroller)
		if (!viewport) return
		viewport.scrollTo(0, target.page)
		let hasArrived = Math.abs(viewport.scrollTop - target.page) < 2
		const lists = [...getLists()]
		for (const [key, top] of target.lists) {
			const list = getScrollViewport(lists.find((entry) => entry.dataset.pageScroll === key))
			list?.scrollTo(0, top)
			if (!list || Math.abs(list.scrollTop - top) >= 2) hasArrived = false
		}
		const isOutOfTime = performance.now() > deadline
		if (!hasArrived && !isOutOfTime) requestAnimationFrame(tryRestore)
	}

	tryRestore()
}
