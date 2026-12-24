<script module lang="ts">
	const assets = import.meta.glob<string>(
		'/node_modules/@phosphor-icons/core/assets/bold/{bookmark-simple,caret-up-down,check,dots-six-vertical,dots-three,list,lock-simple,music-notes,pause,pencil-simple,play,playlist,plus,repeat,repeat-once,share-network,skip-back,skip-forward,speaker-high,speaker-low,speaker-x,upload-simple,user-check,user,user-plus,users,x}-bold.svg',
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
