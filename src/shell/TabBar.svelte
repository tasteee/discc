<script lang="ts">
	import { openUpload } from '../owner/owner-dialogs.svelte'
	import Icon from '../parts/Icon.svelte'
	import { getCurrentPath, getMainLinks } from './nav-links.svelte'

	const links = $derived(getMainLinks())
	const currentPath = $derived(getCurrentPath(false))
</script>

<nav aria-label="Main">
	<z-line></z-line>
	<z-grid columns="4" aligns-x="center" aligns-y="center" padding-y="1">
		{#each links as link (link.label)}
			{const isCurrent = $derived(link.path === currentPath)}
			<z-link href={link.path} tone="primary" underline="none">
				<z-column aligns-x="center" gap="1" padding-x="4" padding-y="1">
					<Icon name={link.icon} />
					<z-text tag="span" size="xs" weight={isCurrent ? 700 : 400} color={isCurrent ? 'strong' : 'muted'}>{link.label}</z-text>
				</z-column>
			</z-link>
		{/each}
		<z-button is-icon aria-label="Upload" onclick={openUpload}>
			<Icon name="plus" />
		</z-button>
	</z-grid>
</nav>
