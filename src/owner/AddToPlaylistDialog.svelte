<script lang="ts">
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

	// Tap a playlist to add the track, tap again to take
	// it out. Each tap saves right away.
	const props: AddToPlaylistDialogPropsT = $props()

	const isOpen = $derived(props.track !== undefined)
	const heading = $derived(`Add “${props.track?.title ?? ''}” to a playlist`)
	const hasPlaylists = $derived(studio.playlists.length > 0)

	const checkHasTrack = (playlist: PlaylistT): boolean => {
		const trackId = props.track?.id ?? ''
		return playlist.trackIds.includes(trackId)
	}

	const describePlaylist = (playlist: PlaylistT): string => {
		const hasTrack = checkHasTrack(playlist)
		if (hasTrack) return 'Added'
		return formatTrackCount(playlist.trackIds.length)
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

<z-dialog class="studio-dialog" is-open={isOpen} {heading} onclose={props.onClose}>
	{#if hasPlaylists}
		<div class="pick-groups">
			{#each studio.playlists as playlist (playlist.id)}
				{const hasTrack = $derived(checkHasTrack(playlist))}
				<button class="choice-row" type="button" aria-pressed={hasTrack} onclick={() => togglePlaylist(playlist)}>
					<z-image class="studio-row-art" src={playlist.coverUrl} alt="" radius="sm"></z-image>
					<span class="choice-row-copy">
						<span>{playlist.name}</span>
						<span class="muted">{describePlaylist(playlist)}</span>
					</span>
					{#if hasTrack}<Icon name="check" />{/if}
				</button>
			{/each}
		</div>
	{:else}
		<z-text color="muted">No playlists yet. Start one with this track.</z-text>
	{/if}
	<z-button slot="footer" kind="soft" onclick={handleNewPlaylist}>
		<Icon name="plus" />
		New playlist
	</z-button>
	<z-button slot="footer" onclick={props.onClose}>Done</z-button>
</z-dialog>
