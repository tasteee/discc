<script lang="ts">
	import Icon from './Icon.svelte'

	type ArtworkPropsT = {
		src: string | undefined
		width: string
		// People are round, music is square.
		isRound?: boolean
		isEager?: boolean
	}

	const props: ArtworkPropsT = $props()
	const radius = $derived(props.isRound ? 'full' : 'md')
	const fallbackIcon = $derived(props.isRound ? 'user' : 'music-notes')
</script>

<z-box width={props.width} min-width={props.width}>
	<z-image src={props.src ?? ''} alt="" ratio="1" {radius} is-eager={props.isEager}>
		<Icon slot="fallback" name={fallbackIcon} />
	</z-image>
</z-box>
