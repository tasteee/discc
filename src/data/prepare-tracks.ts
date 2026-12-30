import type { TrackT } from '../media/player'
import { prefetchTrackPage } from './catalog'
import { checkIsOwnSlug } from './studio.svelte'
import type { CatalogTrackT, TrackPageT } from './types'

// Loads the pages and pictures of the tracks on either side
// of the one playing, so the track page can change with the
// music and never show an empty frame.

const maxPrepared = 8
const pages = new Map<string, Promise<TrackPageT | undefined>>()

// Every list in the app queues whole catalog tracks, but the
// player only promises the fields it plays from.
export const checkIsCatalogTrack = (track: TrackT | undefined): track is CatalogTrackT => {
	return track !== undefined && 'slug' in track && 'artistSlug' in track
}

// Settles either way. A missing picture has its own fallback.
export const decodePicture = async (src: string | undefined) => {
	if (!src) return
	const image = new Image()
	image.src = src
	await image.decode().catch(() => {})
}

const preparePage = async (track: CatalogTrackT) => {
	const page = await prefetchTrackPage(track.artistSlug, track.slug).catch(() => undefined)
	if (!page) return undefined
	const pictures = [page.artist.avatarUrl, ...page.moreTracks.map((other) => other.artwork)]
	for (const src of pictures) void decodePicture(src)
	return page
}

export const prepareTracks = (tracks: (TrackT | undefined)[]) => {
	for (const track of tracks) {
		if (!checkIsCatalogTrack(track)) continue
		void decodePicture(track.artwork)
		// The studio already holds the artist's own tracks.
		const isReady = pages.has(track.id) || checkIsOwnSlug(track.artistSlug)
		if (isReady) continue
		pages.set(track.id, preparePage(track))
		const oldestId = pages.keys().next().value
		if (pages.size > maxPrepared && oldestId) pages.delete(oldestId)
	}
}

export const getPreparedPage = async (trackId: string) => pages.get(trackId)
