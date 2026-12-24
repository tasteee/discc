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
	<z-badge kind="outline" size="sm"><Icon slot="start" name={mark.icon} size="sm" />{mark.label}</z-badge>
{/if}
