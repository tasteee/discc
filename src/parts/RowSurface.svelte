<script lang="ts">
	import type { Snippet } from 'svelte'

	type RowSurfacePropsT = {
		// Stays lit, like the track that's playing.
		isLit?: boolean
		onPress?: (event: MouseEvent) => void
		children: Snippet<[isActive: boolean]>
	}

	// One row in any list. It lights up under the pointer or
	// keyboard focus, and tells what's inside when it does.
	const props: RowSurfacePropsT = $props()
	let isHovered = $state(false)
	let hasFocus = $state(false)
	const isActive = $derived(isHovered || hasFocus)

	const handleEnter = (event: PointerEvent) => (isHovered = event.pointerType === 'mouse')
	const handleLeave = () => (isHovered = false)
	const handleFocusIn = (event: FocusEvent) => (hasFocus = event.target instanceof Element && event.target.matches(':focus-visible'))
	const handleFocusOut = () => (hasFocus = false)
</script>

<z-surface
	kind={isActive || props.isLit ? 'plain' : 'ghost'}
	radius="md"
	padding-x="2"
	padding-y="1-5"
	onpointerenter={handleEnter}
	onpointerleave={handleLeave}
	onfocusin={handleFocusIn}
	onfocusout={handleFocusOut}
	onclick={props.onPress}
>
	{@render props.children(isActive)}
</z-surface>
