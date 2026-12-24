import { toaster } from '@tasteee/zest/z-toaster'
import type { CatalogTrackT } from '../data/types'
import { buildPageHref } from '../routing/page-href'
import { buildEmbedTrackPath, buildTrackPath } from '../routing/routes'

// Sharing copies a link. ShareDialog has what's left: the
// code that puts a track in another website.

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

export const buildShareUrl = (path: string) => new URL(buildPageHref(path), window.location.origin).href

export const copyShareLink = async (target: ShareTargetT) => {
	try {
		await navigator.clipboard.writeText(buildShareUrl(target.path))
		toaster.show('Link copied')
	} catch {
		// Some browsers block copying. The dialog shows the link
		// to copy by hand.
		openShare(target)
	}
}

export const closeShare = () => {
	share.target = undefined
}

export const buildTrackShare = (track: CatalogTrackT): ShareTargetT => ({
	title: track.title,
	path: buildTrackPath(track.artistSlug, track.slug),
	embedPath: buildEmbedTrackPath(track.artistSlug, track.slug)
})
