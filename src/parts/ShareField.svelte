<script lang="ts">
	import Icon from './Icon.svelte'
	import { shareLink } from '../owner/share-link'

	let { value, title }: { value: string; title: string } = $props()
	const canShare = typeof navigator.share === 'function'
</script>

<div class="share-field">
	<z-copy-field {value} aria-label="Track link"></z-copy-field>
	{#if canShare}
		<z-button is-icon kind="soft" aria-label="Share" onclick={() => shareLink(value, title)}>
			<Icon name="share-fat" />
		</z-button>
	{/if}
</div>

<style>
	.share-field {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-2);
	}
</style>
