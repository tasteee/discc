import type { ThemeT } from './theme.svelte'

export const logoChoices = [
	{ value: 'primary', label: 'Primary', light: 'alt-on-light.svg', dark: 'alt-on-dark.svg' },
	{ value: 'spectrum', label: 'Spectrum', light: 'spectrum-on-light.svg', dark: 'spectrum-on-dark.svg' },
	{ value: 'solid', label: 'Solid', light: 'one-color-black.svg', dark: 'one-color-white.svg' }
]

let choice = $state.raw(logoChoices[0])

export const logoPreview = {
	get choice() {
		return choice.value
	},
	src(theme: ThemeT) {
		return `${import.meta.env.BASE_URL}assets/logos/${choice[theme]}`
	}
}

export const chooseLogo = (value: string) => {
	const nextChoice = logoChoices.find((logo) => logo.value === value)
	if (nextChoice) choice = nextChoice
}
