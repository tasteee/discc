<script lang="ts">
	import { buildPageHref } from '../routing/page-href'
	import Icon from '../parts/Icon.svelte'
	import PlayButton from './PlayButton.svelte'
	import Scrubber from './Scrubber.svelte'
	import { player } from './player'
	import type { TrackT } from './player'

	let { track, artistHref }: { track: TrackT; artistHref: string } = $props()

	const isCurrent = $derived($player.track?.id === track.id)
	const repeat = $derived($player.repeat)
	const hasNext = $derived($player.index < $player.queue.length - 1 || repeat === 'all')
</script>

<section class="now-playing" aria-label="Track player">
	<z-image class="artwork" src={track.artwork ?? ''} alt="" radius="lg" is-eager ratio="1">
		<span slot="fallback"><Icon name="music-notes" size="lg" /></span>
	</z-image>
	<div class="titles">
		<h1>{track.title}</h1>
		<a class="media-artist" href={buildPageHref(artistHref)}>{track.artist}</a>
	</div>
	<Scrubber
		value={isCurrent ? $player.currentTime : 0}
		max={isCurrent ? $player.duration : track.duration ?? 0}
		buffered={isCurrent ? $player.buffered : 0}
		disabled={!isCurrent}
		onSeek={player.seek}
	/>
	<div class="transport">
		<z-button is-icon class="round-button" kind={repeat === 'off' ? 'ghost' : 'soft'} aria-label={`Repeat ${repeat}`} onclick={player.cycleRepeat}>
			<Icon name={repeat === 'one' ? 'repeat-once' : 'repeat'} />
		</z-button>
		<z-button is-icon class="round-button" kind="ghost" aria-label="Previous" is-disabled={!isCurrent} onclick={player.previous}>
			<Icon name="skip-back" />
		</z-button>
		<PlayButton {track} />
		<z-button is-icon class="round-button" kind="ghost" aria-label="Next" is-disabled={!isCurrent || !hasNext} onclick={player.next}>
			<Icon name="skip-forward" />
		</z-button>
	</div>
	{#if isCurrent && $player.error}
		<z-text color="danger" size="sm" role="status">{$player.error}</z-text>
	{/if}
</section>

<style>
	.now-playing {
		display: grid;
		gap: var(--space-4);
	}

	.artwork {
		min-width: 0;
	}

	h1 {
		font-size: var(--font-size-2xl);
		line-height: var(--line-height-tight);
	}

	.transport {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
	}
</style>
