<script lang="ts">
	import { openUpload } from '../owner/owner-dialogs.svelte'
	import Icon from '../parts/Icon.svelte'
	import { getCurrentPath, getMainLinks } from './nav-links.svelte'

	const links = $derived(getMainLinks())
	const currentPath = $derived(getCurrentPath(false))
</script>

{#snippet face(icon: string, label: string, isCurrent: boolean)}
	<z-text tag="span" size="xs" weight={isCurrent ? 600 : 400} color={isCurrent ? 'strong' : 'muted'}>
		<z-column aligns-x="center" gap="0-5" padding-x="4" padding-y="1">
			<Icon name={icon} />
			{label}
		</z-column>
	</z-text>
{/snippet}

<nav aria-label="Main">
	<z-line></z-line>
	<z-grid columns="4" aligns-x="center" aligns-y="center" padding-y="1">
		{#each links as link (link.label)}
			<z-link href={link.path} tone="primary" underline="none">
				{@render face(link.icon, link.label, link.path === currentPath)}
			</z-link>
		{/each}
		<z-box role="button" tabindex={0} onclick={openUpload} onkeydown={(event: KeyboardEvent) => event.key === 'Enter' && openUpload()}>
			{@render face('plus', 'Upload', false)}
		</z-box>
	</z-grid>
</nav>
