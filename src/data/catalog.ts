import { replacePath } from '../routing/router.svelte'
import * as demoReader from './demo-catalog-reader'
import { trackLoad } from './page-loads'
import type { ArtistPageT, HomeArtistT, PlaylistPageT, TrackPageT } from './types'

// What the public pages read. Each call is one request
// for one page. Undefined means not found.
//
// `npm run dev` reads the demo catalog. A real build
// reads the API, set VITE_CATALOG=api to try it locally.

const isDemo = import.meta.env.VITE_CATALOG === 'demo'

type MovedT = { movedTo: string }

const checkIsMoved = (body: unknown): body is MovedT => {
	const isObject = typeof body === 'object' && body !== null
	return isObject && 'movedTo' in body
}

// Old links to a renamed item get the new address. The
// page reloads under it, so this request never settles.
const waitForever = <T>() => new Promise<T>(() => {})

const requestPage = async <T>(path: string): Promise<T | MovedT | undefined> => {
	const response = await fetch(path, { headers: { accept: 'application/json' } })
	const isMissing = response.status === 404
	if (isMissing) return undefined
	if (!response.ok) throw new Error(`discc: ${path} answered ${response.status}`)
	return response.json()
}

const fetchPage = async <T>(path: string): Promise<T | undefined> => {
	const body = await requestPage<T>(path)
	if (!checkIsMoved(body)) return body
	replacePath(body.movedTo)
	return waitForever<T>()
}

export const getHomeArtists = async (signal: AbortSignal): Promise<HomeArtistT[]> => {
	if (isDemo) return []
	const response = await fetch('/api/home-artists', { signal })
	if (!response.ok) throw new Error(`discc: home artists answered ${response.status}`)
	return response.json()
}

const encode = (slug: string) => encodeURIComponent(slug)

export const getArtistPage = (artistSlug: string): Promise<ArtistPageT | undefined> => {
	if (isDemo) return demoReader.getArtistPage(artistSlug)
	return trackLoad(fetchPage<ArtistPageT>(`/api/artists/${encode(artistSlug)}`))
}

export const getTrackPage = (artistSlug: string, trackSlug: string): Promise<TrackPageT | undefined> => {
	if (isDemo) return demoReader.getTrackPage(artistSlug, trackSlug)
	return trackLoad(fetchPage<TrackPageT>(`/api/artists/${encode(artistSlug)}/tracks/${encode(trackSlug)}`))
}

// Reads ahead without touching the address or holding up a
// page change. A moved track waits for the real request.
export const prefetchTrackPage = async (artistSlug: string, trackSlug: string): Promise<TrackPageT | undefined> => {
	if (isDemo) return demoReader.getTrackPage(artistSlug, trackSlug)
	const body = await requestPage<TrackPageT>(`/api/artists/${encode(artistSlug)}/tracks/${encode(trackSlug)}`)
	return checkIsMoved(body) ? undefined : body
}

export const getPlaylistPage = (artistSlug: string, playlistSlug: string): Promise<PlaylistPageT | undefined> => {
	if (isDemo) return demoReader.getPlaylistPage(artistSlug, playlistSlug)
	return trackLoad(fetchPage<PlaylistPageT>(`/api/artists/${encode(artistSlug)}/playlists/${encode(playlistSlug)}`))
}
