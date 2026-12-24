import { copyFile, mkdir } from 'node:fs/promises'
import { demoArtists, demoPlaylists, demoTracks } from '../src/data/demo-catalog.ts'
import { buildArtistPath, buildEmbedTrackPath, buildPlaylistPath, buildTrackPath } from '../src/routing/routes.ts'

const output = new URL('../dist-github-pages/', import.meta.url)
const index = new URL('index.html', output)

const paths = [
	...demoArtists.map((artist) => buildArtistPath(artist.slug)),
	...demoTracks.flatMap((track) => [
		buildTrackPath(track.artistSlug, track.slug),
		buildEmbedTrackPath(track.artistSlug, track.slug)
	]),
	...demoPlaylists.map((playlist) => buildPlaylistPath(playlist.artistSlug, playlist.slug))
]

await Promise.all(paths.map(async (path) => {
	const directory = new URL(`.${path}/`, output)
	await mkdir(directory, { recursive: true })
	await copyFile(index, new URL('index.html', directory))
}))

await copyFile(index, new URL('404.html', output))
