<script module lang="ts">
	export type ActionT = {
		label: string
		run: () => void
		isDanger?: boolean
	}
</script>

<script lang="ts">
	import Icon from './Icon.svelte'

	const props: { label: string; actions: ActionT[] } = $props()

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
	<z-button slot="trigger" kind="ghost" is-icon size="sm" aria-label={props.label}>
		<Icon name="dots-three" />
	</z-button>
</z-menu>
