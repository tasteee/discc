import { prefersReducedMotion } from 'svelte/motion'
import { linear } from 'svelte/easing'
import type { TransitionConfig } from 'svelte/transition'

// How the track page changes from one track to the next.
//
// data-swap="key"  text that fades to its new value when the key changes
// data-move        glides to its new spot when the text above it changes size
// data-resize      grows or shrinks to fit its new content

const animationId = 'track-change'
const glide = 'cubic-bezier(0.3, 0, 0.1, 1)'
const moveMs = 560
const leaveMs = 180
const enterMs = 520
// The part of enterMs spent waiting for the old text to go.
const quietPart = 0.35
const pictureMs = 800

export const getDuration = (duration: number) => (prefersReducedMotion.current ? 0 : duration)

// The new picture fades in on top of the old one, which stays
// solid underneath until it's covered. Fading both would let
// the page dim halfway through.
export const cover = (_node: Element): TransitionConfig => ({ duration: getDuration(pictureMs), css: (t) => `opacity: ${t}` })
export const stayUnder = (_node: Element): TransitionConfig => ({ duration: getDuration(pictureMs) })

// Starts once the old content is mostly gone, so two blocks of
// text are never readable at once.
export const enter = (_node: Element): TransitionConfig => {
	const css = (t: number) => `opacity: ${Math.max(0, (t - quietPart) / (1 - quietPart))}`
	return { duration: getDuration(enterMs), easing: linear, css }
}

const findAll = (root: HTMLElement, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)]

const animate = (element: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) => {
	return element.animate(frames, { id: animationId, ...options })
}

const cancelOwnAnimations = (element: HTMLElement) => {
	for (const animation of element.getAnimations()) if (animation.id === animationId) animation.cancel()
}

// A picture of the old text, left where it was to fade out.
const buildGhost = (element: HTMLElement) => {
	const ghost = element.cloneNode(true) as HTMLElement
	const box = element.getBoundingClientRect()
	const style = getComputedStyle(element)
	ghost.removeAttribute('data-swap')
	ghost.removeAttribute('data-wrap')
	ghost.setAttribute('aria-hidden', 'true')
	ghost.inert = true
	Object.assign(ghost.style, {
		position: 'absolute',
		width: `${box.width + 0.5}px`,
		margin: '0',
		// Spelled out, since the font shorthand reads as empty
		// when the numbers are set in tabular figures.
		fontFamily: style.fontFamily,
		fontSize: style.fontSize,
		fontWeight: style.fontWeight,
		fontVariantNumeric: style.fontVariantNumeric,
		lineHeight: style.lineHeight,
		letterSpacing: style.letterSpacing,
		color: style.color,
		pointerEvents: 'none'
	})
	return { ghost, box, opacity: style.opacity }
}

// Call before the page updates, then call what it returns once
// it has. Positions are read as they look right now, so a skip
// in the middle of a change carries on from there.
export const captureChange = (root: HTMLElement) => {
	if (prefersReducedMotion.current) return () => {}
	const moving = findAll(root, '[data-move]').map((element) => ({ element, before: element.getBoundingClientRect() }))
	const resizing = findAll(root, '[data-resize]').map((element) => ({ element, before: element.offsetHeight }))

	const swapping = findAll(root, '[data-swap]').map((element) => {
		const frame = element.closest<HTMLElement>('[data-swap-frame]') ?? root
		return { element, frame, key: element.dataset.swap, ...buildGhost(element) }
	})

	return () => {
		for (const { element } of [...moving, ...resizing]) cancelOwnAnimations(element)

		// Read everything first. Writing in between would make the
		// browser lay the page out again for each element.
		const moves = moving.map(({ element, before }) => {
			const after = element.getBoundingClientRect()
			const x = before.left + before.width / 2 - (after.left + after.width / 2)
			const y = before.top + before.height / 2 - (after.top + after.height / 2)
			const scale = after.width > 0 ? before.width / after.width : 1
			return { element, x, y, scale, isShown: element.isConnected && before.width > 0 && after.width > 0 }
		})
		// The frame itself can shift when its text changes height.
		const swaps = swapping.map((swap) => ({ ...swap, origin: swap.frame.getBoundingClientRect() }))
		const resizes = resizing.map(({ element, before }) => ({ element, before, after: element.offsetHeight }))

		for (const { element, x, y, scale, isShown } of moves) {
			const hasMoved = Math.abs(x) > 0.5 || Math.abs(y) > 0.5 || Math.abs(scale - 1) > 0.002
			if (!isShown || !hasMoved) continue
			animate(element, [{ translate: `${x}px ${y}px`, scale }, { translate: '0px 0px', scale: 1 }], { duration: moveMs, easing: glide })
		}

		for (const { element, before, after } of resizes) {
			if (before === after) continue
			const frames = [{ height: `${before}px`, overflow: 'clip' }, { height: `${after}px`, overflow: 'clip' }]
			animate(element, frames, { duration: moveMs, easing: glide })
		}

		for (const { element, frame, origin, key, ghost, box, opacity } of swaps) {
			if (!element.isConnected || element.dataset.swap === key) continue
			cancelOwnAnimations(element)
			ghost.style.left = `${box.left - origin.left}px`
			ghost.style.top = `${box.top - origin.top}px`
			frame.append(ghost)
			const leaving = animate(ghost, [{ opacity }, { opacity: 0, translate: '0 -6px' }], { duration: leaveMs, easing: 'ease-out', fill: 'forwards' })
			leaving.onfinish = () => ghost.remove()
			const hidden = { opacity: 0, translate: '0 10px' }
			animate(element, [hidden, { ...hidden, offset: quietPart, easing: glide }, { opacity: 1, translate: '0 0' }], { duration: enterMs })
		}
	}
}
