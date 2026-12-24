<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import { chooseTheme, theme } from './theme.svelte'
	import type { ThemeChoiceT } from './theme.svelte'

	// Settings for this browser, so they need no account.
	const themeChoices: { value: ThemeChoiceT; label: string }[] = [
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'device', label: 'Match device' }
	]

	const handleSelect = (event: CustomEvent<{ value: string }>) => chooseTheme(event.detail.value as ThemeChoiceT)
</script>

<z-menu align="end" onselect={handleSelect}>
	<z-button slot="trigger" kind="ghost" is-icon aria-label="Settings">
		<Icon name="gear-six" />
	</z-button>
	<z-menu-label>Theme</z-menu-label>
	{#each themeChoices as choice (choice.value)}
		<z-menu-item type="radio" value={choice.value} is-checked={theme.choice === choice.value}>{choice.label}</z-menu-item>
	{/each}
</z-menu>

<style>
	z-menu {
		text-align: start;
	}
</style>
