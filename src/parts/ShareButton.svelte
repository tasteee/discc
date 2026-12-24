<script lang="ts">
	import { openShare } from '../share/share.svelte'
	import type { ShareTargetT } from '../share/share.svelte'
	import IconButton from './IconButton.svelte'

	const props: { target: ShareTargetT } = $props()
	const handleClick = () => openShare(props.target)
</script>

<IconButton icon="share-network" label="Share" onClick={handleClick} />
