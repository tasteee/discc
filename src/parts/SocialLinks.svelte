<script lang="ts">
	import type { SocialLinkT } from '../data/types'
	import Icon from './Icon.svelte'
	import { findSocialIcon } from './social-icon'

	// An artist's other pages, as logos. Plain links, because
	// z-link adds an arrow to anything that opens a new tab.
	const props: { links: SocialLinkT[] } = $props()
</script>

<z-row gap="2" aligns-y="center" does-wrap>
	{#each props.links as link, index (index)}
		<a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={link.label || link.url} title={link.label || link.url}>
			<z-text tag="span" color="strong"><z-box padding-y="1" padding-right="1"><Icon name={findSocialIcon(link.url)} size="lg" /></z-box></z-text>
		</a>
	{/each}
</z-row>
