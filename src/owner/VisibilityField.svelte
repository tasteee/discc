<script lang="ts">
	import type { VisibilityT } from '../data/types'
	import { readSelection } from '../parts/read-value'

	type VisibilityFieldPropsT = {
		value: VisibilityT
		onChange: (visibility: VisibilityT) => void
	}

	const props: VisibilityFieldPropsT = $props()

	const help: Record<VisibilityT, string> = {
		public: 'Shows on your page.',
		unlisted: 'Works by link only. Hidden from your page.',
		private: 'Only you can open it.'
	}

	// Pressing the chosen one again reports nothing chosen.
	// One must always be on, so that puts it back.
	const handleChange = (event: Event) => {
		const picked = readSelection(event)
		const group = event.currentTarget as HTMLElement & { value: string[] }
		if (picked === '') group.value = [props.value]
		else props.onChange(picked as VisibilityT)
	}
</script>

<z-field label="Who can listen" description={help[props.value]}>
	<z-toggle-button-group kind="outline" value={[props.value]} onchange={handleChange}>
		<z-toggle-button-group-item value="public">Public</z-toggle-button-group-item>
		<z-toggle-button-group-item value="unlisted">Unlisted</z-toggle-button-group-item>
		<z-toggle-button-group-item value="private">Private</z-toggle-button-group-item>
	</z-toggle-button-group>
</z-field>
