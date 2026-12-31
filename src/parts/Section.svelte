<script lang="ts">
	import type { Snippet } from 'svelte'
	import { readSelection } from './read-value'
	import { getScrollViewport } from '../shell/page-scroll'

	export type SectionTabT = { value: string; label: string; count: number }

	type SectionPropsT = {
		title: string
		// How many things are in it, next to the title.
		count?: number
		// Given, tabs take the title's place.
		tabs?: SectionTabT[]
		tab?: string
		onTabChange?: (value: string) => void
		scrollKey: string
		// Adds to whatever the section shows.
		action?: Snippet
		children: Snippet
	}

	// Any list and the bar on top of it: what's in the list,
	// and the button that adds to it. No frame. Everything
	// lines up with the rest of the page.
	const props: SectionPropsT = $props()
	const handleTabChange = (event: Event) => props.onTabChange?.(readSelection(event))
	let scroller = $state<HTMLElement>()

	$effect(() => {
		if (props.scrollKey) getScrollViewport(scroller)?.scrollTo(0, 0)
	})
</script>

<section>
	<z-row class="bar" gap="3" aligns-x="between" aligns-y="center" height="var(--bar-height)">
		<z-line aria-hidden="true"></z-line>
		{#if props.tabs}
			<z-tabs is-fitted aria-label={props.title} value={props.tab} onchange={handleTabChange}>
				{#each props.tabs as tab (tab.value)}
					<z-tab value={tab.value}>{tab.label} <span class="count">{tab.count}</span></z-tab>
				{/each}
			</z-tabs>
		{:else}
			<z-text tag="h2" weight={600}>{props.title}{#if props.count !== undefined}<span class="count">&nbsp; {props.count}</span>{/if}</z-text>
		{/if}
		{@render props.action?.()}
	</z-row>
	<z-scroll-area height="100%" overscroll="contain" bind:this={scroller} data-page-scroll={props.scrollKey} aria-label={props.title}>
		<z-box padding-top="2">{@render props.children()}</z-box>
	</z-scroll-area>
</section>

<style>
	section {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
	}

	/* One fixed height, whatever is in it. The tabs fill it,
	   so their underline lands on the bar's own line. */
	.bar {
		--bar-height: 3rem;
		position: relative;
	}

	z-line {
		position: absolute;
		inset: auto 0 0;
		pointer-events: none;
	}

	/* Equal tabs that share the whole bar. */
	z-tabs {
		position: relative;
		--z-tabs-border-color: transparent;
		--z-tabs-tab-padding: 0;
		--z-tabs-gap: 0;
		flex: 1;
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
