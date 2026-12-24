<script lang="ts">
	import type { Snippet } from 'svelte'
	import { readSelection } from './read-value'

	type TabRowPropsT = {
		label: string
		tabs: { value: string; label: string }[]
		value: string
		onChange: (value: string) => void
		// Sits at the far end, for what this tab can add.
		action?: Snippet
	}

	const props: TabRowPropsT = $props()
	const handleChange = (event: Event) => props.onChange(readSelection(event))
</script>

<z-row aligns-x="between" aligns-y="center" min-height="36px">
	<z-tabs kind="pill" aria-label={props.label} tabs={props.tabs} value={props.value} onchange={handleChange}></z-tabs>
	{@render props.action?.()}
</z-row>
