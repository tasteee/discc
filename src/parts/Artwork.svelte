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
	const radius = $derived(props.fallbackIcon === 'user' ? 'var(--artist-photo-radius)' : `var(--radius-${props.radius ?? 'sm'})`)
</script>

<div style:width={props.width} style:--art-radius={radius}>
	<z-image src={props.src ?? ''} alt="" ratio="1" radius={props.radius ?? 'sm'} is-eager={props.isEager}>
		<Icon slot="fallback" name={props.fallbackIcon ?? 'music-notes'} size={props.radius === 'lg' ? 'lg' : 'md'} />
	</z-image>
</div>

<style>
	div {
		--z-image-radius: var(--art-radius);
		position: relative;
		flex: none;
	}

	/* An edge for pictures close to the page's own color. */
	div::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 1px solid color-mix(in oklch, var(--text-strong) 18%, transparent);
		border-radius: var(--art-radius);
		pointer-events: none;
	}
</style>
