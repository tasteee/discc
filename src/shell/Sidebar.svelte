<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import { openUpload } from '../owner/owner-dialogs.svelte'
	import Icon from '../parts/Icon.svelte'
	import AccountMenu from './AccountMenu.svelte'
	import { getCurrentPath, getMainLinks, getPlaylistLinks } from './nav-links.svelte'

	const mainLinks = $derived(getMainLinks())
	const playlistLinks = $derived(getPlaylistLinks())
	const hasPlaylists = $derived(playlistLinks.length > 0)
	const currentPath = $derived(getCurrentPath(true))
</script>

<z-sidebar value={currentPath}>
	<z-box slot="header" padding-top="2">
		<z-link href="/" size="lg" tone="primary" underline="none">tracks</z-link>
	</z-box>
	{#each mainLinks as link (link.label)}
		<z-sidebar-item value={link.path} href={link.path}>
			<Icon slot="start" name={link.icon} size="sm" />
			{link.label}
		</z-sidebar-item>
	{/each}
	{#if hasPlaylists}
		<z-spacer size="8px"></z-spacer>
		<z-sidebar-group label="Playlists">
			{#each playlistLinks as link (link.path)}
				<z-sidebar-item value={link.path} href={link.path}>{link.label}</z-sidebar-item>
			{/each}
		</z-sidebar-group>
	{/if}
	<z-column slot="footer" gap="2">
		<z-button is-full-width onclick={openUpload}>
			<Icon slot="start" name="upload-simple" size="sm" />
			Upload
		</z-button>
		{#if studio.artist}
			<AccountMenu artist={studio.artist} />
		{/if}
	</z-column>
</z-sidebar>
