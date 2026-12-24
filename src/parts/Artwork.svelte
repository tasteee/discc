<script lang="ts">
	import Icon from './Icon.svelte'

	type ArtworkPropsT = {
		src: string | undefined
		width: string
		// Shown when there's no picture.
		fallbackIcon?: 'music-notes' | 'playlist' | 'user'
		isEager?: boolean
	}

	const props: ArtworkPropsT = $props()
	const isTiny = $derived(Number.parseInt(props.width) <= 24)
</script>

<z-box width={props.width} min-width={props.width}>
	<z-image src={props.src ?? ''} alt="" ratio="1" radius={isTiny ? 'sm' : 'md'} is-eager={props.isEager}>
		<Icon slot="fallback" name={props.fallbackIcon ?? 'music-notes'} size={isTiny ? 'sm' : 'md'} />
	</z-image>
</z-box>
