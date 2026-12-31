<script lang="ts">
	import { untrack } from 'svelte'
	import { fade } from 'svelte/transition'
	import { getTrackPage } from '../data/catalog'
	import { pickMoreTracks } from '../data/more-tracks'
	import { checkIsCatalogTrack, decodePicture, getPreparedPage } from '../data/prepare-tracks'
	import { checkIsOwnSlug, findOwnTrackBySlug, findTrack, studio } from '../data/studio.svelte'
	import type { CatalogTrackT, TrackPageT } from '../data/types'
	import { player } from '../media/player'
	import PlayerBar from '../media/PlayerBar.svelte'
	import { readPagePath } from '../routing/page-href'
	import { replacePath } from '../routing/router.svelte'
	import { buildTrackPath } from '../routing/routes'
	import PageFailure from '../shell/PageFailure.svelte'
	import { getDuration } from '../views/track-change'
	import TrackView from '../views/TrackView.svelte'
	import NotFoundPage from './NotFoundPage.svelte'

	// Opens on the track in the address. From then on, whenever the
	// player moves to another track, the address and the page follow.
	// The old track stays on screen until the new one is ready.

	type ShownPageT = TrackPageT & { isOwner?: boolean }

	const props: { artistSlug: string; trackSlug: string } = $props()
	const pictureLimitMs = 1200
	const followLimitMs = 1500
	const spinnerDelayMs = 1000

	const isCheckingOwner = $derived(studio.status === 'loading')

	const ownPage = $derived.by((): ShownPageT | undefined => {
		const track = checkIsOwnSlug(props.artistSlug) ? findOwnTrackBySlug(props.trackSlug) : undefined
		if (!track || !studio.artist) return undefined
		return { artist: studio.artist, track, moreTracks: pickMoreTracks(studio.tracks, track), isOwner: true }
	})

	let page = $state.raw<ShownPageT>()
	let problem = $state<'missing' | 'failed'>()

	// ---------- following the player ----------

	let followed = $state.raw<CatalogTrackT>()

	const checkIsHere = (track: CatalogTrackT | undefined) => track?.artistSlug === props.artistSlug && track?.slug === props.trackSlug

	const isFollowing = $derived(checkIsHere(followed) && followed?.id !== page?.track.id && followed?.id === $player.track?.id)

	// Only when you open one track while another plays. The page's
	// own controls are for its track, so the bar has the other's.
	const hasPlayerBar = $derived(page !== undefined && $player.track !== undefined && $player.track.id !== page.track.id && !isFollowing)

	$effect(() => {
		let lastId = player.getState().track?.id

		return player.subscribe(({ track }) => {
			if (track?.id === lastId) return
			lastId = track?.id
			if (!checkIsCatalogTrack(track)) return
			// An own track may have been renamed since it was queued.
			const latest = findTrack(track.id) ?? track
			followed = latest
			// Replaced, not pushed, so Back returns to the page you came from.
			const path = buildTrackPath(latest.artistSlug, latest.slug)
			if (readPagePath(window.location.pathname) !== path) replacePath(path)
		})
	})

	// ---------- loading ----------

	const wait = (duration: number) => new Promise<undefined>((resolve) => setTimeout(resolve, duration, undefined))

	// What the queue knows about a track, for when its page is
	// slow or can't be reached.
	const buildQueuedPage = (track: CatalogTrackT): ShownPageT => {
		const isSameArtist = page?.artist.slug === track.artistSlug
		const unknownArtist = { id: track.artistSlug, slug: track.artistSlug, name: track.artist, bio: '', avatarUrl: '', headerUrl: '', links: [] }
		return { artist: isSameArtist && page ? page.artist : unknownArtist, track, moreTracks: [] }
	}

	const loadPage = async (own: ShownPageT | undefined, checkIsStale: () => boolean) => {
		const { artistSlug, trackSlug } = props
		const queued = checkIsHere(followed) ? followed : undefined

		const show = async (next: ShownPageT) => {
			const isChange = page !== undefined && page.track.id !== next.track.id
			if (isChange) await Promise.race([decodePicture(next.track.artwork || next.artist.avatarUrl), wait(pictureLimitMs)])
			if (checkIsStale()) return
			page = next
			problem = undefined
		}

		if (own) return show(own)

		const request = async (): Promise<ShownPageT | undefined> => {
			const prepared = queued ? await getPreparedPage(queued.id) : undefined
			return prepared ?? getTrackPage(artistSlug, trackSlug)
		}

		const pageRequest = request()

		if (queued) {
			const known = await Promise.race([pageRequest.catch(() => undefined), wait(followLimitMs)])
			if (checkIsStale()) return
			await show(known ?? buildQueuedPage(queued))
			if (known) return
			const late = await pageRequest.catch(() => undefined)
			if (late && !checkIsStale()) await show(late)
			return
		}

		// A page you opened yourself says when it's slow.
		const showSpinner = () => {
			if (!checkIsStale()) page = problem = undefined
		}

		const spinnerTimer = setTimeout(showSpinner, spinnerDelayMs)

		try {
			const loaded = await pageRequest
			clearTimeout(spinnerTimer)
			if (checkIsStale()) return
			if (loaded) return await show(loaded)
			page = undefined
			problem = 'missing'
		} catch {
			if (checkIsStale()) return
			page = undefined
			problem = 'failed'
		} finally {
			clearTimeout(spinnerTimer)
		}
	}

	$effect(() => {
		void [props.artistSlug, props.trackSlug]
		if (isCheckingOwner) return
		const own = ownPage
		let isStale = false
		untrack(() => void loadPage(own, () => isStale))
		return () => (isStale = true)
	})
</script>

{#if page}
	<TrackView artist={page.artist} track={page.track} moreTracks={page.moreTracks} isOwner={page.isOwner} {isFollowing} {hasPlayerBar} />
	{#if hasPlayerBar}
		<div data-theme="dark" transition:fade={{ duration: getDuration(250) }}><PlayerBar /></div>
	{/if}
{:else if problem === 'missing'}
	<NotFoundPage />
{:else if problem === 'failed'}
	<PageFailure />
{:else}
	<div class="track-loading" data-theme="dark" role="status" aria-label="Loading track">
		<z-spinner></z-spinner>
	</div>
{/if}

<style>
	.track-loading {
		display: grid;
		place-items: center;
		min-height: 100dvh;
		background: #101014;
	}
</style>
