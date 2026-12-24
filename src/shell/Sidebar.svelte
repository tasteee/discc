<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import { openUpload } from '../owner/owner-dialogs.svelte'
	import Artwork from '../parts/Artwork.svelte'
	import Icon from '../parts/Icon.svelte'
	import IconButton from '../parts/IconButton.svelte'
	import AccountMenu from './AccountMenu.svelte'
	import { getCurrentPath, getMainLinks, getPlaylistLinks } from './nav-links.svelte'

	const mainLinks = $derived(getMainLinks())
	const playlistLinks = $derived(getPlaylistLinks())
	const hasPlaylists = $derived(playlistLinks.length > 0)
	const currentPath = $derived(getCurrentPath(true))
</script>

<z-sidebar is-docked value={currentPath}>
	<z-row slot="header" aligns-x="between" aligns-y="center">
		<z-link href="/" size="lg" tone="primary" underline="none">tracks</z-link>
		<IconButton icon="plus" label="Upload tracks" onClick={openUpload} />
	</z-row>
	{#each mainLinks as link (link.label)}
		<z-sidebar-item value={link.path} href={link.path}>
			<Icon slot="start" name={link.icon} size="sm" />
			{link.label}
		</z-sidebar-item>
	{/each}
	{#if hasPlaylists}
		<z-spacer size="12px"></z-spacer>
		<z-sidebar-group label="Playlists">
			{#each playlistLinks as link (link.path)}
				<z-sidebar-item value={link.path} href={link.path}>
					<z-box slot="start"><Artwork src={link.cover} width="20px" fallbackIcon="playlist" /></z-box>
					{link.label}
				</z-sidebar-item>
			{/each}
		</z-sidebar-group>
	{/if}
	{#if studio.artist}
		<z-box slot="footer" padding-right="2"><AccountMenu artist={studio.artist} /></z-box>
	{/if}
</z-sidebar>
