<script lang="ts">
	import type { Snippet } from 'svelte'

	type DialogPropsT = {
		isOpen: boolean
		heading: string
		description?: string
		size?: 'sm' | 'md' | 'lg'
		onClose: () => void
		children: Snippet
		footer?: Snippet
	}

	// Every dialog in the app. On a phone it becomes a
	// drawer you can drag away.
	const props: DialogPropsT = $props()

	// Close events bubble, so one from a dialog or menu
	// inside this one must not close this one too.
	const handleClose = (event: Event) => {
		if (event.target === event.currentTarget) props.onClose()
	}
</script>

<z-dialog
	is-open={props.isOpen}
	heading={props.heading}
	description={props.description}
	size={props.size ?? 'md'}
	drawer-below="small"
	onclose={handleClose}
>
	<z-box padding-top="3">{@render props.children()}</z-box>
	{#if props.footer}
		<z-row slot="footer" gap="2" aligns-x="end" aligns-y="center" is-full-width>
			{@render props.footer()}
		</z-row>
	{/if}
</z-dialog>
