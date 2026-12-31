import { getScrollViewport } from '../shell/page-scroll'

export const getListScrollViewport = (element: Element) =>
	getScrollViewport(element.closest('z-scroll-area') ?? undefined)

export const scrollNearEdge = (viewport: HTMLElement | null | undefined, y: number) => {
	if (!viewport) return false
	const { top, bottom } = viewport.getBoundingClientRect()
	const edge = Math.min(48, (bottom - top) / 4)
	if (edge <= 0) return false
	const speed = Math.max(-14, Math.min(14, (Math.max(0, y - bottom + edge) - Math.max(0, top + edge - y)) / 3))
	const before = viewport.scrollTop
	viewport.scrollTop += speed
	return viewport.scrollTop !== before
}

export const attachLongPressReorder = (list: HTMLElement, move: (from: number, to: number) => void) => {
	const listeners = new AbortController()
	const { signal } = listeners
	let press: { id: number; row: HTMLElement; x: number; y: number; from: number; to: number } | undefined
	let active = false
	let timer = 0
	let frame = 0
	let target: HTMLElement | undefined
	let scrollViewport: HTMLElement | null | undefined

	const getRows = () => [...list.querySelectorAll<HTMLElement>(':scope > z-list-row, :scope > z-sortable > z-list-row')]

	const updateTarget = () => {
		if (!active || !press) return
		const { row: dragged, y } = press
		scrollNearEdge(scrollViewport, y)
		const others = getRows().filter((row) => row !== dragged)
		const next = others.findIndex((row) => {
			const rect = row.getBoundingClientRect()
			return y < rect.top + rect.height / 2
		})
		press.to = next === -1 ? others.length : next
		target?.removeAttribute('data-drop-position')
		target = press.to === press.from ? undefined : others[next === -1 ? others.length - 1 : next]
		target?.setAttribute('data-drop-position', next === -1 ? 'after' : 'before')
		frame = requestAnimationFrame(updateTarget)
	}

	const reset = () => {
		clearTimeout(timer)
		cancelAnimationFrame(frame)
		press?.row.removeAttribute('data-reordering')
		target?.removeAttribute('data-drop-position')
		press = undefined
		target = undefined
		active = false
	}

	list.addEventListener('touchstart', (event) => {
		reset()
		if (event.touches.length !== 1 || !(event.target instanceof Element) || event.target.closest('z-menu')) return
		const row = event.target.closest<HTMLElement>('z-list-row')
		if (!row) return
		const from = getRows().indexOf(row)
		if (from < 0) return
		const touch = event.touches[0]
		press = { id: touch.identifier, row, x: touch.clientX, y: touch.clientY, from, to: from }
		timer = window.setTimeout(() => {
			if (!press) return
			active = true
			scrollViewport = getListScrollViewport(list)
			press.row.setAttribute('data-reordering', '')
			updateTarget()
		}, 350)
	}, { passive: true, signal })

	list.addEventListener('touchmove', (event) => {
		const touch = [...event.changedTouches].find((entry) => entry.identifier === press?.id)
		if (!touch || !press) return
		if (!active) {
			if (Math.hypot(touch.clientX - press.x, touch.clientY - press.y) > 8) reset()
			return
		}
		event.preventDefault()
		press.y = touch.clientY
	}, { passive: false, signal })

	list.addEventListener('touchend', (event) => {
		if (!press || ![...event.changedTouches].some((touch) => touch.identifier === press?.id)) return
		const { from, to } = press
		const shouldMove = active && from !== to
		if (active) event.preventDefault()
		reset()
		if (shouldMove) move(from, to)
	}, { passive: false, signal })

	list.addEventListener('touchcancel', reset, { signal })
	list.addEventListener('contextmenu', (event) => {
		if (press) event.preventDefault()
	}, { signal })

	return () => {
		reset()
		listeners.abort()
	}
}
