<script lang="ts">
	import Icon from './Icon.svelte'

	type ArtworkPropsT = {
		src: string | undefined
		width: string
		// Changes the icon shown when there's no picture.
		isPerson?: boolean
		isEager?: boolean
	}

	const props: ArtworkPropsT = $props()
	const fallbackIcon = $derived(props.isPerson ? 'user' : 'music-notes')
</script>

<z-box width={props.width} min-width={props.width}>
	<z-image src={props.src ?? ''} alt="" ratio="1" radius="md" is-eager={props.isEager}>
		<Icon slot="fallback" name={fallbackIcon} />
	</z-image>
</z-box>
