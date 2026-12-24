// Site address to logo. Anything else gets a globe.
const logos: Record<string, string> = {
	'instagram.com': 'instagram-logo',
	'tiktok.com': 'tiktok-logo',
	'youtube.com': 'youtube-logo',
	'youtu.be': 'youtube-logo',
	'spotify.com': 'spotify-logo',
	'soundcloud.com': 'soundcloud-logo',
	'apple.com': 'apple-logo',
	'x.com': 'x-logo',
	'twitter.com': 'x-logo',
	'threads.net': 'threads-logo',
	'threads.com': 'threads-logo',
	'facebook.com': 'facebook-logo',
	'twitch.tv': 'twitch-logo',
	'discord.com': 'discord-logo',
	'discord.gg': 'discord-logo',
	'patreon.com': 'patreon-logo',
	'linktr.ee': 'linktree-logo'
}

export const findSocialIcon = (url: string): string => {
	if (!URL.canParse(url)) return 'globe-simple'
	const { hostname } = new URL(url)
	const site = Object.keys(logos).find((domain) => hostname === domain || hostname.endsWith(`.${domain}`))
	return site ? logos[site] : 'globe-simple'
}
