<script lang="ts">
	import Icon from './Icon.svelte'
	import { checkIsOwnSlug, studio } from '../data/studio.svelte'
	import { router } from '../routing/router.svelte'
	import { buildArtistPath, followingPath, savedPath } from '../routing/routes'

	const route = $derived(router.route)
	const artistSlug = $derived('artistSlug' in route ? route.artistSlug : '')
	const active = $derived(checkIsOwnSlug(artistSlug) ? 'me' : route.kind)

	const links = $derived([
		{ key: 'me', label: 'Me', href: buildArtistPath(studio.artist?.slug ?? ''), icon: 'user' },
		{ key: 'following', label: 'Following', href: followingPath, icon: 'users' },
		{ key: 'saved', label: 'Saved', href: savedPath, icon: 'bookmark-simple' }
	])
</script>

<nav class="app-tabs" aria-label="tracks">
	{#each links as link (link.key)}
		<a href={link.href} aria-current={active === link.key ? 'page' : undefined}>
			<Icon name={link.icon} />
			{link.label}
		</a>
	{/each}
	<span aria-disabled="true" title="Coming soon"><Icon name="chat-circle" />Messages</span>
</nav>

<style>
	.app-tabs {
		box-sizing: border-box;
		display: flex;
		padding: var(--space-1);
		border: 1px solid var(--border-default);
		border-radius: var(--radius-lg);
		background: var(--surface-overlay);
		box-shadow: 0 4px 20px rgb(0 0 0 / 12%);
	}

	a, span {
		flex: 1;
		display: grid;
		justify-items: center;
		align-content: center;
		gap: var(--space-1);
		min-height: var(--tab-bar-item-height);
		border-radius: var(--radius-md);
		font-size: var(--font-size-xs);
		color: var(--text-secondary);
	}

	a[aria-current='page'] {
		color: var(--text-strong);
		background: var(--surface-strong);
	}

	span {
		opacity: var(--control-disabled-opacity);
	}

	@media (min-width: 900px) {
		.app-tabs {
			display: none;
		}
	}
</style>
