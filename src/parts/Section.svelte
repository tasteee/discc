<script lang="ts">
	import type { Snippet } from 'svelte'
	import { readSelection } from './read-value'

	export type SectionTabT = { value: string; label: string; count: number }

	type SectionPropsT = {
		title: string
		// Given, tabs take the title's place.
		tabs?: SectionTabT[]
		tab?: string
		onTabChange?: (value: string) => void
		// Adds to whatever the section shows.
		action?: Snippet
		children: Snippet
	}

	// Any list and the bar on top of it: what's in the list,
	// and the button that adds to it. No frame. Everything
	// lines up with the rest of the page.
	const props: SectionPropsT = $props()
	const handleTabChange = (event: Event) => props.onTabChange?.(readSelection(event))
</script>

<section>
	<div class="bar">
		{#if props.tabs}
			<z-tabs aria-label={props.title} value={props.tab} onchange={handleTabChange}>
				{#each props.tabs as tab (tab.value)}
					<z-tab value={tab.value}>{tab.label} <span class="count">{tab.count}</span></z-tab>
				{/each}
			</z-tabs>
		{:else}
			<z-text tag="h2" weight={600}>{props.title}</z-text>
		{/if}
		{@render props.action?.()}
	</div>
	{@render props.children()}
</section>

<style>
	/* One fixed height, whatever is in it. The tabs fill it,
	   so their underline lands on the bar's own line. */
	.bar {
		--bar-height: 3rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: var(--bar-height);
		box-shadow: inset 0 -1px var(--border-default);
	}

	z-tabs {
		--z-tabs-border-color: transparent;
		--z-tabs-tab-padding: 0;
		--z-tabs-gap: var(--space-6);
	}

	z-tabs::part(trigger) {
		height: var(--bar-height);
	}

	.count {
		color: var(--text-tertiary);
		font-weight: var(--font-weight-regular);
		font-variant-numeric: tabular-nums;
	}
</style>
