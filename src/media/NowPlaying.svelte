<script lang="ts">
	import Artwork from '../parts/Artwork.svelte'
	import Dialog from '../parts/Dialog.svelte'
	import { navigate } from '../routing/router.svelte'
	import { player } from './player'
	import type { TrackT } from './player'
	import SeekBar from './SeekBar.svelte'
	import Transport from './Transport.svelte'

	type NowPlayingPropsT = {
		track: TrackT
		isOpen: boolean
		onClose: () => void
	}

	// The phone's full player, pulled up from the slim bar.
	const props: NowPlayingPropsT = $props()

	const openTrack = () => {
		props.onClose()
		if (props.track.href) navigate(props.track.href)
	}

	const stopPlaying = () => {
		props.onClose()
		player.stop()
	}
</script>

{#snippet footer()}
	<z-button kind="ghost" onclick={stopPlaying}>Stop</z-button>
	<z-button kind="soft" onclick={openTrack}>Go to track</z-button>
{/snippet}

<Dialog isOpen={props.isOpen} heading="Now playing" onClose={props.onClose} {footer}>
	<z-column gap="5" aligns-x="center">
		<Artwork src={props.track.artwork} width="240px" />
		<z-column gap="1" aligns-x="center">
			<z-heading tag="h3" size="sm">{props.track.title}</z-heading>
			<z-text color="muted">{props.track.artist}</z-text>
		</z-column>
		<SeekBar />
		<Transport />
	</z-column>
</Dialog>
