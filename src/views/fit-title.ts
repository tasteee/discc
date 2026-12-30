// Use actual glyph widths and normal word wrapping. Only break a word if
// it still cannot fit at the smallest size.
export function fitTitle(title: HTMLElement) {
	const column = title.parentElement!
	const fit = () => {
		const width = column.clientWidth
		if (!width || !title.isConnected) return
		const stacked = !!getComputedStyle(column).getPropertyValue('--stacked')
		const max = Math.min(stacked ? 50 : 96, Math.round(width * (stacked ? .15 : .18)))
		const min = Math.max(24, Math.round(width * .077))
		const largest = (lines: number, low: number, high: number) => {
			let best = 0
			while (low <= high) {
				const size = Math.floor((low + high) / 2)
				title.style.fontSize = size + 'px'
				const height = parseFloat(getComputedStyle(title).lineHeight) * lines + parseFloat(getComputedStyle(title).paddingBottom)
				if (title.scrollHeight <= height + 1 && title.scrollWidth <= title.clientWidth + 1) {
					best = size
					low = size + 1
				} else high = size - 1
			}
			return best
		}
		title.removeAttribute('data-wrap')
		title.style.overflowWrap = 'normal'
		let size = largest(1, Math.round(max * .8), max)
		const wrapped = !size
		if (wrapped) {
			title.setAttribute('data-wrap', '')
			size = largest(2, min, max) || largest(3, min, Math.round(max * .72)) || min
		}
		title.style.fontSize = size + 'px'
		title.style.overflowWrap = ''
		const top = wrapped ? (title.nextElementSibling as HTMLElement).offsetTop : (title.offsetHeight - 44) / 2
		column.style.setProperty('--share-top', top + 'px')
	}
	const observer = new ResizeObserver(fit)
	observer.observe(column)
	const changes = new MutationObserver(fit)
	changes.observe(title, { childList: true, characterData: true, subtree: true })
	document.fonts.ready.then(fit)
	return () => {
		observer.disconnect()
		changes.disconnect()
	}
}
