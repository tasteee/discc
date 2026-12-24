<script lang="ts">
	import Icon from './Icon.svelte'

	// A page's quiet controls. The label shows on hover and
	// is what screen readers say.
	const props: { icon: string; label: string; onClick: () => void } = $props()
</script>

<z-button kind="ghost" is-icon aria-label={props.label} title={props.label} onclick={props.onClick}>
	<Icon name={props.icon} />
</z-button>
