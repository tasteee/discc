<script lang="ts">
	import { signOutOfStudio } from '../data/studio.svelte'
	import type { ArtistT } from '../data/types'
	import { openProfile } from '../owner/owner-dialogs.svelte'
	import ActionMenu from '../parts/ActionMenu.svelte'
	import Icon from '../parts/Icon.svelte'
	import { navigate } from '../routing/router.svelte'

	// Things about the account, not the music. The sidebar
	// shows it by name; a phone shows it as the page's "⋯".
	const props: { artist: ArtistT; isIcon?: boolean } = $props()

	const handleSignOut = async () => {
		await signOutOfStudio()
		navigate('/')
	}

	const actions = [
		{ label: 'Edit profile', run: openProfile },
		{ label: 'Sign out', run: handleSignOut }
	]
</script>

{#if props.isIcon}
	<ActionMenu label="Account" size="md" {actions} />
{:else}
	<ActionMenu label="Account" {actions}>
		{#snippet trigger()}
			<z-button slot="trigger" kind="ghost" is-full-width>
				<z-avatar slot="start" size="xs" name={props.artist.name} src={props.artist.avatarUrl}></z-avatar>
				{props.artist.name}
				<Icon slot="end" name="caret-up-down" size="sm" />
			</z-button>
		{/snippet}
	</ActionMenu>
{/if}
