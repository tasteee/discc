<script lang="ts">
	import Icon from './Icon.svelte'

	type Action = {
		label: string
		run: () => void
		isDanger?: boolean
	}

	let { label, actions }: { label: string; actions: Action[] } = $props()

	const items = $derived(actions.map((action, index) => ({
		label: action.label,
		value: String(index),
		isDanger: action.isDanger
	})))

	const handleSelect = (event: CustomEvent<{ value: string }>) => {
		actions[Number(event.detail.value)]?.run()
	}
</script>

<z-menu {items} align="end" onselect={handleSelect}>
	<z-button slot="trigger" class="round-button" kind="ghost" is-icon size="sm" aria-label={label}>
		<Icon name="dots-three" />
	</z-button>
</z-menu>
