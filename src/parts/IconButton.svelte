<script lang="ts">
	import { viewport } from '../shell/viewport.svelte'
	import Icon from './Icon.svelte'

	type IconButtonPropsT = {
		icon: string
		label: string
		onClick: () => void
		// The one thing this area is for, like adding a track.
		isMain?: boolean
		isSmall?: boolean
	}

	// An icon with its name in a tooltip, which is also what
	// screen readers say.
	const props: IconButtonPropsT = $props()
	const size = $derived(props.isMain || props.isSmall || viewport.isCompact ? 'sm' : 'md')
</script>

<z-tooltip content={props.label}>
	<z-button kind={props.isMain ? 'solid' : 'outline'} tone={props.isMain ? 'secondary' : 'neutral'} {size} is-icon aria-label={props.label} onclick={props.onClick}>
		<Icon name={props.icon} {size} />
	</z-button>
</z-tooltip>
