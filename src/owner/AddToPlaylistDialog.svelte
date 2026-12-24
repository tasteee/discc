<script lang="ts">
	import Artwork from '../parts/Artwork.svelte'
	import Dialog from '../parts/Dialog.svelte'
	import Icon from '../parts/Icon.svelte'
	import { toaster } from '@tasteee/zest/z-toaster'
	import { setPlaylistTracks, studio } from '../data/studio.svelte'
	import { getErrorReason } from '../data/studio-api'
	import type { CatalogTrackT, PlaylistT } from '../data/types'
	import { formatTrackCount } from '../parts/format-count'

	type AddToPlaylistDialogPropsT = {
		track: CatalogTrackT | undefined
		onNewPlaylist: (trackId: string) => void
		onClose: () => void
	}

	// Add puts the track in, Added takes it out. Each press
	// saves right away.
	const props: AddToPlaylistDialogPropsT = $props()

	const isOpen = $derived(props.track !== undefined)
	const heading = $derived(`Add “${props.track?.title ?? ''}” to a playlist`)
	const hasPlaylists = $derived(studio.playlists.length > 0)

	const checkHasTrack = (playlist: PlaylistT): boolean => {
		const trackId = props.track?.id ?? ''
		return playlist.trackIds.includes(trackId)
	}

	const togglePlaylist = async (playlist: PlaylistT) => {
		const track = props.track
		if (!track) return
		const hasTrack = checkHasTrack(playlist)
		const withoutTrack = playlist.trackIds.filter((id) => id !== track.id)
		const withTrack = [...playlist.trackIds, track.id]
		const nextIds = hasTrack ? withoutTrack : withTrack

		try {
			await setPlaylistTracks(playlist.id, nextIds)
		} catch (saveError) {
			toaster.show(`Couldn't update the playlist (${getErrorReason(saveError)}).`)
		}
	}

	const handleNewPlaylist = () => {
		const trackId = props.track?.id ?? ''
		props.onNewPlaylist(trackId)
	}
</script>

{#snippet footer()}
	<z-button kind="soft" onclick={handleNewPlaylist}>
		<Icon slot="start" name="plus" size="sm" />
		New playlist
	</z-button>
	<z-button onclick={props.onClose}>Done</z-button>
{/snippet}

<Dialog {isOpen} {heading} onClose={props.onClose} {footer}>
	{#if hasPlaylists}
		<z-list>
			{#each studio.playlists as playlist (playlist.id)}
				{const hasTrack = $derived(checkHasTrack(playlist))}
				<z-list-row>
					<Artwork src={playlist.coverUrl} width="40px" />
					<z-column>
						<z-text tag="span" weight={500}>{playlist.name}</z-text>
						<z-text tag="span" size="sm" color="muted">{formatTrackCount(playlist.trackIds.length)}</z-text>
					</z-column>
					<z-button size="sm" kind={hasTrack ? 'solid' : 'soft'} aria-label={hasTrack ? `Remove from ${playlist.name}` : `Add to ${playlist.name}`} onclick={() => togglePlaylist(playlist)}>
						<Icon slot="start" name={hasTrack ? 'check' : 'plus'} size="sm" />
						{hasTrack ? 'Added' : 'Add'}
					</z-button>
				</z-list-row>
			{/each}
		</z-list>
	{:else}
		<z-text color="muted">No playlists yet. Start one with this track.</z-text>
	{/if}
</Dialog>
