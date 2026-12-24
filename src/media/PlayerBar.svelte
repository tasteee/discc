<script lang="ts">
	import Artwork from '../parts/Artwork.svelte'
	import Icon from '../parts/Icon.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { viewport } from '../shell/viewport.svelte'
	import NowPlaying from './NowPlaying.svelte'
	import { player } from './player'
	import SeekBar from './SeekBar.svelte'
	import Transport from './Transport.svelte'

	// Along the bottom of every page while something plays.
	// A phone gets a slim bar that opens the full player.
	const track = $derived($player.track)
	const label = $derived($player.isPlaying ? 'Pause' : 'Play')
	const icon = $derived($player.isPlaying ? 'pause' : 'play')
	const isSilent = $derived($player.isMuted || $player.volume === 0)
	const volume = $derived(isSilent ? 0 : Math.round($player.volume * 100))
	const volumeIcon = $derived(isSilent ? 'speaker-x' : volume < 50 ? 'speaker-low' : 'speaker-high')
	const muteLabel = $derived($player.isMuted ? 'Unmute' : 'Mute')
	let isExpanded = $state(false)

	const openExpanded = () => (isExpanded = true)
	const closeExpanded = () => (isExpanded = false)
	const handleVolume = (event: CustomEvent<{ value: number }>) => player.setVolume(event.detail.value / 100)
</script>

{#if track}
	<section aria-label="Player">
		{#if viewport.isCompact}
			<z-column>
				<z-progress size="sm" value={$player.currentTime} max={$player.duration || 1} aria-label="Playback progress"></z-progress>
				<z-grid columns="minmax(0, 1fr) auto auto" gap="1" padding-x="4" padding-y="2" aligns-y="center">
					<z-row gap="3" aligns-y="center" onclick={openExpanded}>
						<Artwork src={track.artwork} width="40px" />
						<z-column>
							<z-text tag="span" weight={500}>{track.title}</z-text>
							<z-text tag="span" size="sm" color={$player.error ? 'danger' : 'muted'}>{$player.error || track.artist}</z-text>
						</z-column>
					</z-row>
					<z-button is-icon kind="ghost" aria-label="Open player" aria-haspopup="dialog" onclick={openExpanded}>
						<Icon name="caret-up-down" size="sm" />
					</z-button>
					<z-button is-icon aria-label={label} onclick={player.toggle}>
						<Icon name={icon} />
					</z-button>
				</z-grid>
				<NowPlaying {track} isOpen={isExpanded} onClose={closeExpanded} />
			</z-column>
		{:else}
			<z-line></z-line>
			<z-grid columns="minmax(0, 1fr) minmax(0, 36rem) minmax(0, 1fr)" gap="6" padding-x="4" padding-y="2" aligns-y="center">
				<z-row gap="3" aligns-y="center">
					<Artwork src={track.artwork} width="40px" />
					<z-column>
						<z-link href={buildPageHref(track.href ?? '/')} tone="primary">{track.title}</z-link>
						<z-text tag="span" size="sm" color={$player.error ? 'danger' : 'muted'}>{$player.error || track.artist}</z-text>
					</z-column>
				</z-row>
				<z-column gap="1">
					<Transport />
					<SeekBar />
				</z-column>
				<z-row gap="1" aligns-x="end" aligns-y="center">
					<z-popover placement="top-end" aria-label="Volume">
						<z-button slot="trigger" is-icon size="sm" kind="ghost" aria-label={`Volume ${volume}%`}>
							<Icon name={volumeIcon} size="sm" />
						</z-button>
						<z-grid columns="auto 12rem" gap="2" aligns-y="center">
							<z-button is-icon size="sm" kind="ghost" aria-label={muteLabel} onclick={player.toggleMuted}>
								<Icon name={volumeIcon} size="sm" />
							</z-button>
							<z-slider aria-label="Volume" value={volume} value-suffix="%" oninput={handleVolume}></z-slider>
						</z-grid>
					</z-popover>
					<z-button is-icon size="sm" kind="ghost" aria-label="Close player" onclick={player.stop}>
						<Icon name="x" size="sm" />
					</z-button>
				</z-row>
			</z-grid>
		{/if}
	</section>
{/if}
