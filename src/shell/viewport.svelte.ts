import { MediaQuery } from 'svelte/reactivity'

// Zest's "medium" breakpoint. Below it the player turns
// into a slim one.
const compactQuery = new MediaQuery('max-width: 47.99rem')

// Room for tracks and playlists side by side.
const wideQuery = new MediaQuery('min-width: 64rem')

// Dragging rows needs a mouse or trackpad. On touch the
// same drag is how you scroll, so rows move by menu.
const finePointerQuery = new MediaQuery('pointer: fine')

export const viewport = {
	get isCompact() {
		return compactQuery.current
	},
	get isWide() {
		return wideQuery.current
	},
	get canDrag() {
		return finePointerQuery.current
	}
}
