import { toaster } from '@tasteee/zest/z-toaster'

// Shares any tracks path: the phone's share sheet where
// there is one, a copied link everywhere else.
export const shareLink = async (path: string, title: string) => {
	const url = new URL(path, window.location.origin).href
	const canShare = typeof navigator.share === 'function'

	if (!canShare) {
		await navigator.clipboard.writeText(url)
		toaster.show('Link copied')
		return
	}

	try {
		await navigator.share({ title, url })
	} catch (shareError) {
		// Closing the share sheet throws. Nothing to do.
		const wasDismissed = shareError instanceof DOMException && shareError.name === 'AbortError'
		if (!wasDismissed) console.warn('tracks: share failed', shareError)
	}
}
