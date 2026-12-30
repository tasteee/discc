import type { CatalogTrackT } from './types'

// Match the public API in the local demo and the artist's own studio.
export const pickMoreTracks = (tracks: CatalogTrackT[], current: CatalogTrackT) => {
	const pool = tracks.filter(track => track.id !== current.id && track.artistSlug === current.artistSlug && track.visibility === 'public')
	const result: CatalogTrackT[] = []
	while (pool.length && result.length < 3) {
		const index = Math.floor(Math.random() * pool.length)
		result.push(pool.splice(index, 1)[0])
	}
	return result
}
