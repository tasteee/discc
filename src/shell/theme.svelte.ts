import { MediaQuery } from 'svelte/reactivity'

// Light or dark. It follows the device until someone picks
// one, and the pick is remembered in this browser.

export type ThemeT = 'light' | 'dark'
export type ThemeChoiceT = ThemeT | 'device'

// index.html reads this too, before the first paint.
const storageKey = 'tracks-theme'
const darkQuery = new MediaQuery('prefers-color-scheme: dark')

// Storage can be blocked, as in a private window.
const readChoice = (): ThemeChoiceT => {
	try {
		const saved = localStorage.getItem(storageKey)
		return saved === 'light' || saved === 'dark' ? saved : 'device'
	} catch {
		return 'device'
	}
}

let choice = $state<ThemeChoiceT>(readChoice())

export const theme = {
	get choice(): ThemeChoiceT {
		return choice
	},
	get current(): ThemeT {
		if (choice !== 'device') return choice
		return darkQuery.current ? 'dark' : 'light'
	},
	// For the player, which stands out from any page.
	get opposite(): ThemeT {
		return theme.current === 'dark' ? 'light' : 'dark'
	}
}

export const chooseTheme = (nextChoice: ThemeChoiceT) => {
	choice = nextChoice

	try {
		if (nextChoice === 'device') localStorage.removeItem(storageKey)
		else localStorage.setItem(storageKey, nextChoice)
	} catch {
		// The pick still holds until the page closes.
	}
}
