import { checkIsOwnSlug, studio } from '../data/studio.svelte'
import { router } from '../routing/router.svelte'
import { buildArtistPath, buildPlaylistPath, followingPath, savedPath } from '../routing/routes'

// The signed-in artist's places, shared by the sidebar
// and the phone's tab bar so they never disagree.

export const getMainLinks = () => [
	{ path: buildArtistPath(studio.artist?.slug ?? ''), label: 'My page', icon: 'user' },
	{ path: followingPath, label: 'Following', icon: 'users' },
	{ path: savedPath, label: 'Saved', icon: 'bookmark-simple' }
]

export const getPlaylistLinks = () => studio.playlists.map((playlist) => ({
	path: buildPlaylistPath(playlist.artistSlug, playlist.slug),
	label: playlist.name,
	cover: playlist.coverUrl
}))

// A track of yours counts as being on your page. So does
// a playlist, unless the menu lists playlists itself.
export const getCurrentPath = (doesListPlaylists: boolean): string => {
	const route = router.route
	if (route.kind === 'following') return followingPath
	if (route.kind === 'saved') return savedPath
	const isOwnPage = 'artistSlug' in route && checkIsOwnSlug(route.artistSlug)
	if (!isOwnPage) return ''
	const isListedPlaylist = doesListPlaylists && route.kind === 'playlist'
	if (isListedPlaylist) return buildPlaylistPath(route.artistSlug, route.playlistSlug)
	return buildArtistPath(route.artistSlug)
}
