<script module lang="ts">
	const assets = import.meta.glob<string>(
		'/node_modules/@phosphor-icons/core/assets/bold/{apple-logo,bookmark-simple,caret-up-down,check,discord-logo,dots-six-vertical,dots-three,facebook-logo,globe-simple,instagram-logo,link-simple,linktree-logo,list,lock-simple,music-notes,patreon-logo,pause,pencil-simple,play,playlist,plus,repeat,repeat-once,share-network,skip-back,skip-forward,soundcloud-logo,speaker-high,speaker-low,speaker-x,spotify-logo,threads-logo,tiktok-logo,twitch-logo,upload-simple,user-check,user,user-plus,users,x,x-logo,youtube-logo}-bold.svg',
		{ eager: true, query: '?raw', import: 'default' }
	)
</script>

<script lang="ts">
	let { name, size = 'md', slot }: { name: string; size?: 'sm' | 'md' | 'lg'; slot?: string } = $props()
	// Spread, since Svelte can't see that callers sit inside
	// a Zest element with that slot.
	const placement = $derived(slot ? { slot } : {})
	const svg = $derived(assets[`/node_modules/@phosphor-icons/core/assets/bold/${name}-bold.svg`])
</script>

<z-icon {size} {...placement} src={svg}></z-icon>
