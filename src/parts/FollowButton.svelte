<script lang="ts">
	import Icon from './Icon.svelte'
	import type { ArtistT } from '../data/types'
	import { checkIsFollowing, checkIsOwnSlug, checkIsSignedInArtist, toggleFollow } from '../data/viewer.svelte'

	type FollowButtonPropsT = {
		artist: ArtistT
	}

	// Only signed-in artists see it. There are no follower
	// counts anywhere.
	const props: FollowButtonPropsT = $props()


	const isSelf = $derived(checkIsOwnSlug(props.artist.slug))
	const canFollow = $derived(checkIsSignedInArtist() && !isSelf)
	const isFollowing = $derived(checkIsFollowing(props.artist.id))
	const label = $derived(isFollowing ? 'Following' : 'Follow')
	const iconName = $derived(isFollowing ? 'user-check' : 'user-plus')
	const kind = $derived(isFollowing ? 'outline' : 'soft')

	const handleClick = () => toggleFollow(props.artist.id)
</script>

{#if canFollow}
	<z-button {kind} onclick={handleClick}>
		<Icon slot="start" name={iconName} size="sm" />
		{label}
	</z-button>
{/if}
