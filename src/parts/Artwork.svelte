<script lang="ts">
	import Icon from './Icon.svelte'

	type ArtworkPropsT = {
		src: string | undefined
		width: string
		radius?: 'sm' | 'md' | 'lg'
		// Shown when there's no picture.
		fallbackIcon?: 'music-notes' | 'playlist' | 'user'
		isEager?: boolean
	}

	const props: ArtworkPropsT = $props()
</script>

<z-box width={props.width} min-width={props.width}>
	<z-image src={props.src ?? ''} alt="" ratio="1" radius={props.radius ?? 'sm'} is-eager={props.isEager}>
		<Icon slot="fallback" name={props.fallbackIcon ?? 'music-notes'} size={props.radius === 'lg' ? 'lg' : 'md'} />
	</z-image>
</z-box>
