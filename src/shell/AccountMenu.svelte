<script lang="ts">
	import { signOutOfStudio, studio } from '../data/studio.svelte'
	import type { ArtistT } from '../data/types'
	import { navigate } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'

	// Things about the account, not the music.
	const props: { artist: ArtistT } = $props()

	const handleSignOut = async () => {
		await signOutOfStudio()
		navigate('/')
	}

	const handleSelect = (event: CustomEvent<{ value: string }>) => {
		if (event.detail.value === 'page') navigate(buildArtistPath(props.artist.slug))
		if (event.detail.value === 'sign-out') handleSignOut()
	}
</script>

<z-menu align="end" onselect={handleSelect}>
	<z-button slot="trigger" kind="plain" size="sm" is-icon aria-label="Account">
		<z-avatar size="sm" name={props.artist.name} src={props.artist.avatarUrl} aria-hidden="true"></z-avatar>
	</z-button>
	<z-menu-label>{studio.email}</z-menu-label>
	<z-menu-item value="page">Your page</z-menu-item>
	<z-menu-separator></z-menu-separator>
	<z-menu-item value="sign-out">Sign out</z-menu-item>
</z-menu>

<style>
	z-menu {
		text-align: start;
	}

	z-button {
		--z-avatar-size: var(--control-height-sm);
		--z-button-radius: var(--radius-full);
	}

	z-button::part(base) {
		border: 0;
	}
</style>
