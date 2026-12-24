export const isGitHubPages = import.meta.env.MODE === 'github-pages'

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')

export const buildPageHref = (path: string): string => `${basePath}${path}`

export const readPagePath = (pathname: string): string | undefined => {
	if (pathname === basePath) return '/'
	if (pathname.startsWith(`${basePath}/`)) return pathname.slice(basePath.length)
	return undefined
}
