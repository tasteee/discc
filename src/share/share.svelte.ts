import type { CatalogTrackT } from '../data/types'
import { buildEmbedTrackPath, buildTrackPath } from '../routing/routes'

// One place to share anything. Any page, row, or menu
// opens it; ShareDialog draws it.

export type ShareTargetT = {
	title: string
	path: string
	// Tracks can also be placed in another website.
	embedPath?: string
}

export const share = $state<{ target: ShareTargetT | undefined }>({ target: undefined })

export const openShare = (target: ShareTargetT) => {
	share.target = target
}

export const closeShare = () => {
	share.target = undefined
}

export const buildTrackShare = (track: CatalogTrackT): ShareTargetT => ({
	title: track.title,
	path: buildTrackPath(track.artistSlug, track.slug),
	embedPath: buildEmbedTrackPath(track.artistSlug, track.slug)
})
