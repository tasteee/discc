import { tick } from 'svelte'
import { buildPageHref, readPagePath } from './page-href'
import { parseRoute } from './routes'
import type { RouteT } from './routes'

// One shared route. Links anywhere, even inside custom elements'
// shadow DOM, move between pages without a reload, so
// the music never stops.

const readRoute = (): RouteT => {
	const pagePath = readPagePath(window.location.pathname)
	return pagePath ? parseRoute(pagePath) : { kind: 'not-found' }
}

export const router = $state<{ route: RouteT }>({ route: readRoute() })

type ViewTransitionDocumentT = Document & {
	startViewTransition?: (update: () => Promise<void>) => unknown
}

// Page changes fade: the old page out quickly, the new
// one in a little slower (see app.css). Browsers without
// view transitions just switch.
const showRoute = (shouldScrollUp: boolean) => {
	const updatePage = async () => {
		router.route = readRoute()
		if (shouldScrollUp) window.scrollTo(0, 0)
		await tick()
	}

	const transitionDocument = document as ViewTransitionDocumentT
	const canTransition = typeof transitionDocument.startViewTransition === 'function'
	if (!canTransition) return updatePage()
	transitionDocument.startViewTransition?.(updatePage)
}

export const navigate = (path: string) => {
	const href = buildPageHref(path)
	if (href === window.location.pathname) return
	window.history.pushState(null, '', href)
	showRoute(true)
}

// Swaps the address without a new history entry, as when
// an old link points at a renamed track.
export const replacePath = (path: string) => {
	window.history.replaceState(null, '', buildPageHref(path))
	router.route = readRoute()
}

const findAnchor = (event: MouseEvent): HTMLAnchorElement | undefined => {
	const path = event.composedPath()
	const anchors = path.filter((entry) => entry instanceof HTMLAnchorElement) as HTMLAnchorElement[]
	return anchors[0]
}

const checkIsPlainClick = (event: MouseEvent): boolean => {
	const hasModifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
	const isMainButton = event.button === 0
	return isMainButton && !hasModifier && !event.defaultPrevented
}

const handleDocumentClick = (event: MouseEvent) => {
	const isPlainClick = checkIsPlainClick(event)
	if (!isPlainClick) return
	const anchor = findAnchor(event)
	if (!anchor) return
	const opensElsewhere = anchor.target !== '' || anchor.hasAttribute('download')
	if (opensElsewhere) return
	const url = new URL(anchor.href, window.location.href)
	const isOwnSite = url.origin === window.location.origin
	if (!isOwnSite) return
	// Server paths, like a sign-in link, load for real.
	const pagePath = readPagePath(url.pathname)
	if (!pagePath) return
	const isServerPath = pagePath.startsWith('/api/') || pagePath.startsWith('/media/')
	if (isServerPath) return
	event.preventDefault()
	navigate(pagePath)
}

const handlePopState = () => showRoute(false)

export const startRouter = () => {
	document.addEventListener('click', handleDocumentClick)
	window.addEventListener('popstate', handlePopState)
}
