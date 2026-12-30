<script lang="ts">
	import Artwork from '../parts/Artwork.svelte'
	import Icon from '../parts/Icon.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { theme } from '../shell/theme.svelte'
	import { viewport } from '../shell/viewport.svelte'
	import NowPlaying from './NowPlaying.svelte'
	import { player } from './player'
	import SeekBar from './SeekBar.svelte'
	import Transport from './Transport.svelte'

	// Floats at the bottom of every page once a track plays.
	// A phone gets a slim one that opens the full player. It
	// wears the opposite theme, so it never blends in.
	const track = $derived($player.track)
	const label = $derived(($player.isPlaying || $player.isLoading) ? 'Pause' : 'Play')
	const icon = $derived(($player.isPlaying || $player.isLoading) ? 'pause' : 'play')
	const isSilent = $derived($player.isMuted || $player.volume === 0)
	const volume = $derived(isSilent ? 0 : Math.round($player.volume * 100))
	const volumeIcon = $derived(isSilent ? 'speaker-x' : volume < 50 ? 'speaker-low' : 'speaker-high')
	const muteLabel = $derived($player.isMuted ? 'Unmute' : 'Mute')
	const progress = $derived($player.duration > 0 ? $player.currentTime / $player.duration : 0)
	let isExpanded = $state(false)

	const openExpanded = () => (isExpanded = true)
	const closeExpanded = () => (isExpanded = false)
	const handleVolume = (event: CustomEvent<{ value: number }>) => player.setVolume(event.detail.value / 100)
</script>

{#snippet subtitle()}
	<z-text tag="span" size="sm" color={$player.error ? 'danger' : 'muted'}>{$player.error || ($player.isLoading ? 'Loading…' : track?.artist)}</z-text>
{/snippet}

{#if track}
	<section aria-label="Player">
		{#if viewport.isCompact}
			<div class="bar slim" data-theme={theme.opposite}>
				<button type="button" class="what" aria-label={`Open player, ${track.title}`} aria-haspopup="dialog" onclick={openExpanded}>
					<Artwork src={track.artwork} width="2.75rem" />
					<span class="names">
						<z-text tag="span" weight={600}>{track.title}</z-text>
						{@render subtitle()}
					</span>
				</button>
				<z-button is-icon aria-label={label} is-disabled={!track.src} onclick={player.toggle}>
					<Icon name={icon} />
				</z-button>
				<span class="progress" style:scale={`${progress} 1`} aria-hidden="true"></span>
			</div>
			<div data-theme={theme.opposite}><NowPlaying {track} isOpen={isExpanded} onClose={closeExpanded} /></div>
		{:else}
			<div class="bar" data-theme={theme.opposite}>
				<a class="what" href={buildPageHref(track.href ?? '/')}>
					<Artwork src={track.artwork} width="2.75rem" />
					<span class="names">
						<z-text tag="span" weight={600}>{track.title}</z-text>
						{@render subtitle()}
					</span>
				</a>
				<Transport />
				<SeekBar />
				<z-row gap="1" aligns-y="center">
					<z-popover placement="top-end" aria-label="Volume">
						<z-button slot="trigger" is-icon size="sm" kind="ghost" aria-label={`Volume ${volume}%`}>
							<Icon name={volumeIcon} size="sm" />
						</z-button>
						<z-grid columns="auto 12rem" gap="2" aligns-y="center">
							<z-button is-icon size="sm" kind="ghost" aria-label={muteLabel} onclick={player.toggleMuted}>
								<Icon name={volumeIcon} size="sm" />
							</z-button>
							<z-slider tone="secondary" aria-label="Volume" value={volume} value-suffix="%" oninput={handleVolume}></z-slider>
						</z-grid>
					</z-popover>
					<z-button is-icon size="sm" kind="ghost" aria-label="Close player" onclick={player.stop}>
						<Icon name="x" size="sm" />
					</z-button>
				</z-row>
			</div>
		{/if}
	</section>
{/if}

<style>
	section {
		position: fixed;
		inset: auto 0 0;
		z-index: var(--layer-toolbar);
		padding: 0 var(--space-8) calc(var(--space-4) + env(safe-area-inset-bottom));
		/* What's behind fades out instead of being cut off. */
		background: linear-gradient(transparent, var(--surface-page) 60%);
		pointer-events: none;
		animation: rise var(--motion-slow) var(--ease-enter);
	}

	/* As wide as the page, so its edges line up with the
	   lists above it. */
	.bar {
		position: relative;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: minmax(0, 15rem) auto minmax(0, 1fr) auto;
		gap: var(--space-6);
		align-items: center;
		max-width: calc(72rem - var(--space-8) * 2);
		margin-inline: auto;
		padding: var(--space-2) var(--space-3) var(--space-2) var(--space-2);
		overflow: hidden;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-lg);
		background: var(--surface-overlay);
		color: var(--text-primary);
		box-shadow: var(--shadow-overlay);
		pointer-events: auto;
	}

	.what {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-3);
		align-items: center;
		min-width: 0;
		padding: 0;
		border: 0;
		border-radius: var(--radius-sm);
		background: none;
		color: inherit;
		font: inherit;
		text-align: start;
		text-decoration: none;
		cursor: pointer;
	}

	.what:focus-visible {
		outline: 2px solid var(--border-focus);
		outline-offset: 2px;
	}

	.names {
		display: grid;
		min-width: 0;
	}

	.names > :global(z-text)::part(base) {
		line-height: 1.35;
	}

	.names > :global(z-text) {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.slim {
		grid-template-columns: minmax(0, 1fr) auto;
		gap: var(--space-3);
	}

	.progress {
		position: absolute;
		inset: auto 0 0;
		height: 2px;
		background: var(--accent-secondary);
		transform-origin: left;
	}

	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 calc(var(--motion-distance-md) * var(--motion-travel));
		}
	}

	@media (max-width: 47.99rem) {
		section {
			padding: 0 var(--space-2) calc(var(--space-2) + env(safe-area-inset-bottom));
		}
	}
</style>
