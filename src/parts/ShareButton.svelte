<script lang="ts">
	import { openShare } from '../share/share.svelte'
	import type { ShareTargetT } from '../share/share.svelte'
	import Icon from './Icon.svelte'

	const props: { target: ShareTargetT } = $props()
	const handleClick = () => openShare(props.target)
</script>

<z-button kind="soft" onclick={handleClick}>
	<Icon slot="start" name="share-network" size="sm" />
	Share
</z-button>
