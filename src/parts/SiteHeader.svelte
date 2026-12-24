<script lang="ts">
	import type { Snippet } from 'svelte'
	import { buildPageHref } from '../routing/page-href'

	const props: { end?: Snippet } = $props()
</script>

<z-row aligns-x="between" aligns-y="center" min-height="40px" is-full-width>
	<z-link href={buildPageHref('/')} size="lg" tone="primary" underline="none">tracks</z-link>
	{@render props.end?.()}
</z-row>
