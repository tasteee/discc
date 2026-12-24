<script lang="ts">
	type ConfirmDialogPropsT = {
		open: boolean
		heading: string
		message: string
		confirmLabel: string
		isWorking: boolean
		onConfirm: () => void
		onClose: () => void
	}

	// A yes-or-no question for something that can't be
	// undone, like deleting a track.
	const props: ConfirmDialogPropsT = $props()
</script>

<z-dialog is-open={props.open} heading={props.heading} onclose={props.onClose}>
	<z-text color="muted">{props.message}</z-text>
	<z-button slot="footer" kind="soft" onclick={props.onClose}>Keep it</z-button>
	<z-button slot="footer" tone="danger" is-loading={props.isWorking} onclick={props.onConfirm}>{props.confirmLabel}</z-button>
</z-dialog>
