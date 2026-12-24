<script module lang="ts">
	const assets = import.meta.glob<string>(
		'/node_modules/@phosphor-icons/core/assets/bold/{arrow-square-out,bookmark-simple,books,caret-left,caret-right,chat-circle,check,dots-six-vertical,dots-three,link,list,music-notes,pause,pencil-simple,play,plus,repeat,repeat-once,share-fat,shuffle,skip-back,skip-forward,speaker-high,speaker-low,speaker-x,upload-simple,user-check,user,user-plus,users,x}-bold.svg',
		{ eager: true, query: '?raw', import: 'default' }
	)
</script>

<script lang="ts">
	let { name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' } = $props()
	const svg = $derived(assets[`/node_modules/@phosphor-icons/core/assets/bold/${name}-bold.svg`])
</script>

<z-icon {size} src={svg}></z-icon>
