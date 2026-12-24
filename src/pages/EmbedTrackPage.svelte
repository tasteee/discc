<script lang="ts">
	import { buildPageHref } from '../routing/page-href'
	import { buildTrackPath } from '../routing/routes'
	import Scrubber from '../media/Scrubber.svelte'
	import PlayButton from '../media/PlayButton.svelte'
	import { player } from '../media/player'
	import type { PlayerStateT } from '../media/player'
	import { getTrackPage } from '../data/catalog'
	import type { TrackPageT } from '../data/types'

	type EmbedTrackPagePropsT = {
		artistSlug: string
		trackSlug: string
	}

	// The player other sites put in an iframe. One track,
	// its art, play, and seek. Everything else opens tracks.
	const props: EmbedTrackPagePropsT = $props()
	const pageRequest = $derived(getTrackPage(props.artistSlug, props.trackSlug))

	let currentTime = $state(0)
	let duration = $state(0)
	let isCurrent = $state(false)

	const applyState = (state: PlayerStateT) => {
		currentTime = state.currentTime
		duration = state.duration
		isCurrent = state.track !== undefined
	}

	$effect(() => player.subscribe(applyState))

	const buildTrackUrl = (page: TrackPageT) => buildPageHref(buildTrackPath(page.artist.slug, page.track.slug))
	const shownTime = $derived(isCurrent ? currentTime : 0)

	// Before play, the stored length shows. After, the
	// audio's own.
	const getShownDuration = (page: TrackPageT) => {
		const storedDuration = page.track.duration ?? 0
		if (isCurrent) return duration
		return storedDuration
	}

</script>

{#await pageRequest then page}
	{#if page}
		<div class="embed">
			<z-image class="embed-art" src={page.track.artwork} alt="" radius="sm" is-eager></z-image>
			<div class="embed-body">
				<div class="embed-head">
					<div class="embed-titles">
						<a class="embed-title" href={buildTrackUrl(page)} target="_blank" rel="noopener">{page.track.title}</a>
						<span class="embed-artist">{page.artist.name}</span>
					</div>
					<a class="embed-brand" href={buildTrackUrl(page)} target="_blank" rel="noopener">tracks</a>
				</div>
				<div class="embed-controls">
					<PlayButton track={page.track} size="md" />
					<Scrubber class="embed-scrubber" time="sides" value={shownTime} max={getShownDuration(page)} disabled={!isCurrent} onSeek={player.seek} />
				</div>
			</div>
		</div>
	{:else}
		<div class="embed embed-missing">
			<span class="embed-artist">This track isn't available.</span>
		</div>
	{/if}
{/await}
