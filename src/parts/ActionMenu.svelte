<script module lang="ts">
	export type ActionT = {
		label: string
		run: () => void
		isDanger?: boolean
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte'
	import Icon from './Icon.svelte'

	type ActionMenuPropsT = {
		label: string
		actions: ActionT[]
		size?: 'sm' | 'md'
		// Replaces the "⋯". Must carry slot="trigger".
		trigger?: Snippet
	}

	const props: ActionMenuPropsT = $props()

	const items = $derived(props.actions.map((action, index) => ({
		label: action.label,
		value: String(index),
		isDanger: action.isDanger
	})))

	const handleSelect = (event: CustomEvent<{ value: string }>) => {
		props.actions[Number(event.detail.value)]?.run()
	}
</script>

<z-menu {items} align="end" onselect={handleSelect}>
	{#if props.trigger}
		{@render props.trigger()}
	{:else}
		<z-button slot="trigger" kind="ghost" is-icon size={props.size ?? 'sm'} aria-label={props.label}>
			<Icon name="dots-three" />
		</z-button>
	{/if}
</z-menu>
