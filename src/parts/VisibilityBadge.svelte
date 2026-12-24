<script lang="ts">
	import type { VisibilityT } from '../data/types'
	import Icon from './Icon.svelte'

	// Only the owner sees this, and only for things that
	// aren't public. Quiet text, so titles stay loudest.
	const props: { visibility: VisibilityT } = $props()

	const marks = {
		unlisted: { label: 'Unlisted', icon: 'link-simple' },
		private: { label: 'Private', icon: 'lock-simple' }
	}

	const mark = $derived(props.visibility === 'public' ? undefined : marks[props.visibility])
</script>

{#if mark}
	<z-text tag="span" size="xs" color="muted">
		<z-row gap="1" aligns-y="center"><Icon name={mark.icon} size="sm" />{mark.label}</z-row>
	</z-text>
{/if}
