<script lang="ts">
	import { tick, untrack } from 'svelte'
	import { fade } from 'svelte/transition'
	import type { ArtistT, CatalogTrackT } from '../data/types'
	import { fitTitle } from './fit-title'
	import { player } from '../media/player'
	import RecordSleeve from '../media/RecordSleeve.svelte'
	import TrackControls from '../media/TrackControls.svelte'
	import { openAddToPlaylist, openEditTrack } from '../owner/owner-dialogs.svelte'
	import Artwork from '../parts/Artwork.svelte'
	import { formatDuration } from '../parts/format-media'
	import IconButton from '../parts/IconButton.svelte'
	import VisibilityBadge from '../parts/VisibilityBadge.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { checkIsPlainClick, navigate } from '../routing/router.svelte'
	import { buildArtistPath, buildTrackPath } from '../routing/routes'
	import { viewport } from '../shell/viewport.svelte'
	import { captureChange, enter, getDuration } from './track-change'

	type TrackViewPropsT = {
		artist: ArtistT
		track: CatalogTrackT
		moreTracks: CatalogTrackT[]
		isOwner?: boolean
		// The player has moved on and this page is about to follow.
		isFollowing?: boolean
		hasPlayerBar?: boolean
	}

	const props: TrackViewPropsT = $props()
	const isFollowing = $derived(props.isFollowing ?? false)
	const track = $derived(props.track)
	const artist = $derived(props.artist)
	const isCurrent = $derived(isFollowing || $player.track?.id === track.id)
	// Loading counts, so the record keeps turning between tracks.
	const playing = $derived(isCurrent && ($player.isPlaying || $player.isLoading))
	const hasMore = $derived(props.moreTracks.length > 0)
	const hasDetails = $derived(hasMore || track.description || track.genre)
	// The other songs can turn up after the track itself.
	const contentKey = $derived(`${track.id} ${hasMore}`)
	const content = $derived({ key: contentKey })
	let details = $state<HTMLElement>()
	let page = $state<HTMLElement>()

	// The page stays in place from one track to the next. This
	// notes how it looks just before a change, then eases it over.
	$effect.pre(() => {
		void contentKey
		const element = untrack(() => page)
		if (!element) return
		const playChange = captureChange(element)
		void tick().then(playChange)
	})

	const showDetails = () => {
		details?.focus({ preventScroll: true })
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
		details?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' })
	}

	const openRelease = (event: MouseEvent, release: CatalogTrackT) => {
		if (!checkIsPlainClick(event)) return
		event.preventDefault()
		navigate(buildTrackPath(release.artistSlug, release.slug))
		if (player.checkIsCurrent(release.id)) player.play()
		else player.playTrack(release, player.getState().queue)
	}
</script>

<svelte:head>
	<title>{track.title} · {artist.name} · discc</title>
</svelte:head>

<article class={['track-page', { 'has-player-bar': props.hasPlayerBar }]} data-theme="dark" bind:this={page}>
	<div class="hero">
		<div class="stage">
			<div class="artslot"><RecordSleeve artwork={track.artwork} portrait={artist.avatarUrl} {playing} /></div>
			<div class={["player", { shareable: track.visibility !== "private" }]} data-swap-frame>
				<h1 {@attach fitTitle} title={track.title} data-swap={track.id}>{track.title}</h1>
				<div class="byline" data-move>
					<a class="artist" data-swap={artist.id} title={artist.name} href={buildPageHref(buildArtistPath(artist.slug))}>
						<z-avatar is-square size="md" name={artist.name} src={artist.avatarUrl} aria-hidden="true"></z-avatar>
						<span>{artist.name}</span>
					</a>
					{#if props.isOwner}
						<VisibilityBadge visibility={track.visibility} />
						<z-row class="owner-actions" gap="2" aligns-y="center">
							<IconButton isPrimary={viewport.isWide} icon="pencil-simple" label="Edit track" onClick={() => openEditTrack(track)} />
							<IconButton isPrimary={viewport.isWide} icon="playlist" label="Add to playlist" onClick={() => openAddToPlaylist(track)} />
						</z-row>
					{/if}
				</div>
				{#if track.visibility === 'private'}
					<p>Only you can listen. Edit visibility to share this track.</p>
				{/if}
				<TrackControls {track} moreTracks={props.moreTracks} {isFollowing} />
			</div>
		</div>
		{#if hasDetails}
			<button class="down" aria-label={hasMore ? `More from ${artist.name}` : 'Track details'} onclick={showDetails} transition:fade={{ duration: getDuration(250) }}>
				<svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path d="m5 9 7 7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>
		{/if}
	</div>
	<div class="details" bind:this={details} tabindex="-1" data-resize>
		{#key content}
			<div class={['about', { filled: hasDetails }]} in:enter out:fade={{ duration: getDuration(180) }}>
				{#if hasMore}
					<h2>More from {artist.name}</h2>
					<div class="releases">
						{#each props.moreTracks as other (other.id)}
							<a class="release" href={buildPageHref(buildTrackPath(other.artistSlug, other.slug))} onclick={(event) => openRelease(event, other)}>
								<Artwork src={other.artwork} width="100%" radius="md" />
								<span>{other.title}</span>
								{#if other.duration}<small>{formatDuration(other.duration)}</small>{/if}
							</a>
						{/each}
					</div>
				{/if}
				{#if track.genre || track.description}
					<section>
						<h2>About {track.title}</h2>
						{#if track.description}<p>{track.description}</p>{/if}
						{#if track.genre}<small>{track.genre}</small>{/if}
					</section>
				{/if}
			</div>
		{/key}
	</div>
</article>

<style>
	.track-page {
		--content: 72rem;
		--gutter: clamp(1.5rem, 7vw, 7rem);
		--ink: #101014;
		background: var(--ink);
		color: white;
		font-family: var(--font-sans);
		overflow-wrap: anywhere;
	}

	.hero {
		position: relative;
		isolation: isolate;
		display: grid;
		align-items: center;
		min-height: 100dvh;
		box-sizing: border-box;
		padding: 6rem var(--gutter) calc(6rem + env(safe-area-inset-bottom));
		overflow: hidden;
		--backdrop: radial-gradient(ellipse at 25% 25%, #754965, #29232e 55%, var(--ink));
		background: var(--backdrop);
	}

	.hero::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(to right, #0b080f33, #0b080f99),
			linear-gradient(#100c1685, #100c1655 40%, #101014bc 86%, var(--ink));
	}

	.stage, .details {
		margin-inline: auto;
		width: 100%;
		max-width: var(--content);
	}

	.stage {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		align-items: center;
		gap: min(7.5vw, 7rem);
	}

	.player {
		position: relative;
		min-width: 0;
		container-type: inline-size;
	}

	h1, h2, p { margin: 0; }

	h1 {
		font-size: clamp(2.5rem, 18cqi, 6rem);
		font-weight: 700;
		letter-spacing: -0.045em;

		text-wrap: wrap;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		overflow: hidden;
		line-height: 1.075;
		padding-bottom: .06em;
		margin-left: -0.035em;
	}

	.artist span {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		padding-bottom: .25em;
		margin-bottom: -.25em;
	}

	.byline, .artist {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.byline {
		margin-top: 1.5rem;
		flex-wrap: nowrap;
	}

	.owner-actions {
		flex: none;
	}

	@media (min-width: 64rem) {
		.owner-actions {
			margin-inline-start: auto;
		}
	}

	a {
		color: inherit;
		text-decoration: none;
	}

	.artist {
		min-width: 0;
		font-size: clamp(1.125rem, 4.5cqi, 1.5rem);
		font-weight: 500;
		letter-spacing: -0.025em;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-thickness: 1px;
		text-decoration-color: #ffffff94;
	}

	.artist:hover { text-decoration-color: currentColor; }

	z-avatar {
		flex: none;
		--z-avatar-border-color: #ffffff50;
	}

	a:focus-visible, button:focus-visible {
		outline: 2px solid white;
		outline-offset: 6px;
		border-radius: 0.5rem;
	}

	.down {
		position: absolute;
		bottom: calc(clamp(0.75rem, 3dvh, 2.5rem) + env(safe-area-inset-bottom));
		left: 50%;
		translate: -50%;
		background: none;
		border: 0;
		width: 3.25rem;
		height: 3.25rem;
		display: grid;
		place-items: center;
		color: inherit;
		cursor: pointer;
		transition: translate 250ms;
	}

	.has-player-bar .down { translate: -50% -4.5rem; }

	/* No room for it between the controls and the bar. */
	@media (max-height: 48rem) {
		.has-player-bar .down { visibility: hidden; }
	}

	@media (prefers-reduced-motion: no-preference) {
		.down svg { animation: bounce 3.4s ease-in-out infinite; }
	}

	@keyframes bounce {
		0%, 64%, 80%, 94%, 100% { translate: 0; }
		72% { translate: 0 7px; }
		87% { translate: 0 3px; }
	}

	.details {
		position: relative;
		width: calc(100% - 2 * var(--gutter));
		outline: 0;
	}

	.filled {
		padding-block: clamp(2rem, 7vw, 6rem) calc(5rem + env(safe-area-inset-bottom));
	}

	/* The old text fades out over the new, without adding height. */
	.about:global([inert]) {
		position: absolute;
		inset: 0 0 auto;
	}

	h2 {
		font-size: clamp(1.75rem, 3.5vw, 3rem);
		line-height: 1.1;
		letter-spacing: -0.05em;
	}

	.releases {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(1rem, 3vw, 2.25rem);
		margin-top: 2rem;
	}

	.release {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 1rem;
		align-items: center;
		font-size: 1.25rem;
		font-weight: 500;
		letter-spacing: -0.025em;
	}

	.release :global(> div) { grid-column: 1 / -1; }
	.release:hover span { text-decoration: underline; text-underline-offset: 0.2em; }

	.releases + section {
		border-top: 1px solid #fff2;
		margin-top: 4rem;
		padding-top: 3rem;
	}

	section h2 { font-size: 1.5rem; }

	p, small {
		display: block;
		color: #ffffffb8;
		font-weight: 400;
		line-height: 1.5;
	}

	p { margin-top: 1rem; white-space: pre-line; max-width: 65ch; }
	section small { margin-top: 0.75rem; }
	small { font-size: 0.9375rem; font-variant-numeric: tabular-nums; }

	@media (max-width: 62rem) and (orientation: portrait) {
		.hero {
			--start: clamp(76px, 11dvh, 110px);
			--end: clamp(68px, 28dvh - 95px, 176px);
			padding-block: var(--start) calc(var(--end) + env(safe-area-inset-bottom));
			align-items: stretch;
		}
		.hero::before { background: linear-gradient(#100c1699, #100c1666 30%, #101014ad 50%, #101014da 75%, var(--ink)); }
		.stage {
			max-width: 30rem;
			min-height: calc(100dvh - var(--start) - var(--end) - env(safe-area-inset-bottom));
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: minmax(6rem, 1fr) auto;
			align-items: stretch;
			gap: clamp(14px, 8dvh - 30px, 42px);
		}
		.artslot { container-type: size; display: grid; place-items: center; }
		.byline { margin-top: 1rem; min-height: 44px; gap: .5rem; }
		z-avatar { --z-avatar-size: 36px; }
		.player { --stacked: 1; }
		.shareable h1:not([data-wrap]) { margin-right: 58px; }
		.shareable:has(:global(h1[data-wrap])) .byline { padding-right: 56px; }
		.down { bottom: calc(0.25rem + env(safe-area-inset-bottom)); }
	}

	@media (max-width: 47.99rem) {
		.releases { grid-template-columns: 1fr; margin-top: 1.5rem; }
		.release { grid-template-columns: 4.75rem minmax(0, 1fr) auto; font-size: 1.1rem; }
		.release :global(> div) { grid-column: 1; }
	}

	@media (orientation: landscape) and (max-height: 34rem) {
		.hero { padding-block: 4.5rem 3.5rem; }
		.stage { gap: 5vw; grid-template-columns: minmax(0, 1fr) minmax(16rem, 1.05fr); }
		.byline { margin-top: 0.5rem; }
		.down { bottom: 0; }
		h1 { font-size: 13cqi; }
	}
</style>
