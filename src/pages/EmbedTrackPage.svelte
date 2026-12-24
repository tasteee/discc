<script lang="ts">
	import { buildPageHref } from '../routing/page-href'
	import { buildTrackPath } from '../routing/routes'
	import SeekBar from '../media/SeekBar.svelte'
	import Artwork from '../parts/Artwork.svelte'
	import PlayButton from '../media/PlayButton.svelte'
	import { player } from '../media/player'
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

	const isCurrent = $derived($player.track !== undefined)
	const buildTrackUrl = (page: TrackPageT) => buildPageHref(buildTrackPath(page.artist.slug, page.track.slug))
</script>

{#await pageRequest then page}
	{#if page}
		<z-row gap="4" padding="3" height="100dvh" aligns-y="center">
			<Artwork src={page.track.artwork} width="88px" isEager />
			<z-column gap="2" is-full-width>
				<z-row gap="3" aligns-x="between" aligns-y="start">
					<z-column>
						<z-link href={buildTrackUrl(page)} target="_blank" tone="primary">{page.track.title}</z-link>
						<z-text tag="span" size="sm" color="muted">{page.artist.name}</z-text>
					</z-column>
					<z-link href={buildTrackUrl(page)} target="_blank" size="sm" tone="primary">tracks</z-link>
				</z-row>
				<z-row gap="3" aligns-y="center">
					<PlayButton track={page.track} />
					<SeekBar duration={page.track.duration} isDisabled={!isCurrent} />
				</z-row>
			</z-column>
		</z-row>
	{:else}
		<z-center min-height="100dvh"><z-text color="muted">This track isn't available.</z-text></z-center>
	{/if}
{/await}
