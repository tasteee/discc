// Pages scroll inside the shell, between the sidebar and
// the player, so the shell keeps each page's position
// that a browser would normally keep for the window.

const positions = new Map<string, number>()
const restoreWindowMs = 1000
let scroller: HTMLElement | undefined

const getViewport = () => scroller?.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]')

export const setPageScroller = (element: HTMLElement | undefined) => (scroller = element)

export const savePosition = (entryKey: string) => {
	positions.set(entryKey, getViewport()?.scrollTop ?? 0)
}

export const scrollToTop = () => getViewport()?.scrollTo(0, 0)

// Back lands where you left. A page still filling in is
// too short at first, so this retries for a moment.
export const restorePosition = (entryKey: string) => {
	const target = positions.get(entryKey) ?? 0
	const deadline = performance.now() + restoreWindowMs

	const tryRestore = () => {
		const viewport = getViewport()
		if (!viewport) return
		viewport.scrollTo(0, target)
		const hasArrived = Math.abs(viewport.scrollTop - target) < 2
		const isOutOfTime = performance.now() > deadline
		if (!hasArrived && !isOutOfTime) requestAnimationFrame(tryRestore)
	}

	tryRestore()
}
