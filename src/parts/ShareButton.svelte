<script lang="ts">
	import { copyShareLink } from '../share/share.svelte'
	import type { ShareTargetT } from '../share/share.svelte'
	import IconButton from './IconButton.svelte'

	const props: { target: ShareTargetT } = $props()
	const handleClick = () => copyShareLink(props.target)
</script>

<IconButton icon="share-network" label="Copy link" onClick={handleClick} />
