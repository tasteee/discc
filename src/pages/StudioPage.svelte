<script lang="ts">
	import { studio } from '../data/studio.svelte'
	import { replacePath } from '../routing/router.svelte'
	import { buildArtistPath } from '../routing/routes'
	import PageFailure from '../shell/PageFailure.svelte'
	import PageSkeleton from '../shell/PageSkeleton.svelte'
	import Onboarding from './Onboarding.svelte'

	// Where sign-in lands. Signed out goes to sign in. A
	// new artist picks a name. Everyone else goes to their
	// own page, where they manage everything.
	$effect(() => {
		const isSignedOut = studio.status === 'signed-out'
		if (isSignedOut) replacePath('/signin')
		const artist = studio.artist
		const isReady = studio.status === 'ready' && artist !== null
		if (isReady) replacePath(buildArtistPath(artist.slug))
	})
</script>

{#if studio.status === 'no-artist'}
	<Onboarding />
{:else if studio.status === 'failed'}
	<PageFailure />
{:else}
	<PageSkeleton />
{/if}
