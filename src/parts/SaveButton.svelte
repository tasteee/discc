<script lang="ts">
	import Icon from './Icon.svelte'
	import type { CatalogTrackT } from '../data/types'
	import { checkIsOwnSlug, checkIsSaved, checkIsSignedInArtist, toggleSave } from '../data/viewer.svelte'

	type SaveButtonPropsT = {
		track: CatalogTrackT
	}

	// Only signed-in artists see it, and never on their
	// own songs. No counts, just the artist's own state.
	const props: SaveButtonPropsT = $props()


	const isOwnTrack = $derived(checkIsOwnSlug(props.track.artistSlug))
	const isPublic = $derived(props.track.visibility === 'public')
	const canSave = $derived(checkIsSignedInArtist() && !isOwnTrack && isPublic)
	const isSaved = $derived(checkIsSaved(props.track.id))
	const label = $derived(isSaved ? 'Saved' : 'Save')
	const iconName = $derived(isSaved ? 'check' : 'bookmark-simple')
	const kind = $derived(isSaved ? 'outline' : 'soft')

	const handleClick = () => toggleSave(props.track.id)
</script>

{#if canSave}
	<z-button {kind} onclick={handleClick}>
		<Icon slot="start" name={iconName} size="sm" />
		{label}
	</z-button>
{/if}
