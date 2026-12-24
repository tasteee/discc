import { tick } from 'svelte'
import { settleLoads } from '../data/page-loads'
import { restorePosition, savePosition, scrollToTop } from '../shell/page-scroll'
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

// A page's open tab, and how far into a long list it is,
// live in the address, so Back and a shared link both
// land on them.
const readParam = (name: string) => new URLSearchParams(window.location.search).get(name) ?? ''
const readTab = () => readParam('tab')
const readListPage = () => Math.max(1, Math.floor(Number(readParam('page'))) || 1)

export const router = $state<{ route: RouteT; tab: string; listPage: number }>({ route: readRoute(), tab: readTab(), listPage: readListPage() })

const maxHoldMs = 300
const getAddress = () => window.location.pathname + window.location.search
const readEntryKey = (): string => window.history.state?.key ?? 'first'
let entryKey = readEntryKey()

const readAddress = () => {
	router.route = readRoute()
	router.tab = readTab()
	router.listPage = readListPage()
}

type ViewTransitionDocumentT = Document & {
	startViewTransition?: (update: () => Promise<void>) => unknown
}

// Pages cross-fade once the next one is ready. Browsers
// without view transitions, and people who ask for less
// motion, just switch.
const showRoute = (place: () => void) => {
	const updatePage = async () => {
		readAddress()
		await tick()
		await settleLoads(maxHoldMs)
		await tick()
		place()
	}

	const transitionDocument = document as ViewTransitionDocumentT
	const prefersLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
	const canTransition = typeof transitionDocument.startViewTransition === 'function' && !prefersLessMotion
	if (!canTransition) return updatePage()
	transitionDocument.startViewTransition?.(updatePage)
}

export const navigate = (path: string) => {
	const href = buildPageHref(path)
	if (href === getAddress()) return scrollToTop()
	savePosition(entryKey)
	entryKey = crypto.randomUUID()
	window.history.pushState({ key: entryKey }, '', href)
	showRoute(scrollToTop)
}

// Swaps the address without a new history entry, as when
// an old link points at a renamed track.
export const replacePath = (path: string) => {
	window.history.replaceState(window.history.state, '', buildPageHref(path))
	readAddress()
}

const replaceParam = (name: string, value: string) => {
	const url = new URL(window.location.href)
	url.searchParams.set(name, value)
	window.history.replaceState(window.history.state, '', url)
	readAddress()
}

export const replaceTab = (tab: string) => replaceParam('tab', tab)
export const replaceListPage = (listPage: number) => replaceParam('page', String(listPage))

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
	navigate(pagePath + url.search)
}

const handlePopState = () => {
	savePosition(entryKey)
	entryKey = readEntryKey()
	const landingKey = entryKey
	showRoute(() => restorePosition(landingKey))
}

export const startRouter = () => {
	document.addEventListener('click', handleDocumentClick)
	window.addEventListener('popstate', handlePopState)
}
