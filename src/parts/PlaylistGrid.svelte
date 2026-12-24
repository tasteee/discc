<script lang="ts">
	import type { PlaylistT } from '../data/types'
	import { buildPageHref } from '../routing/page-href'
	import { buildPlaylistPath } from '../routing/routes'
	import Artwork from './Artwork.svelte'
	import { formatTrackCount } from './format-count'
	import VisibilityBadge from './VisibilityBadge.svelte'

	// An artist's playlists, by cover, when they have a tab to
	// themselves. The whole tile opens it.
	const props: { playlists: PlaylistT[] } = $props()
	const buildHref = (playlist: PlaylistT) => buildPageHref(buildPlaylistPath(playlist.artistSlug, playlist.slug))
</script>

<ul>
	{#each props.playlists as playlist (playlist.id)}
		<li>
			<a href={buildHref(playlist)}>
				<Artwork src={playlist.coverUrl} width="100%" radius="md" fallbackIcon="playlist" />
				<z-row gap="2" aligns-x="between" aligns-y="start" does-wrap>
					<z-column>
						<z-text tag="span" weight={600}>{playlist.name}</z-text>
						<z-text tag="span" size="sm" color="muted">{formatTrackCount(playlist.trackIds.length)}</z-text>
					</z-column>
					<VisibilityBadge visibility={playlist.visibility} />
				</z-row>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		isolation: isolate;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-6);
		margin: 0;
		padding: var(--space-3) 0 0;
		list-style: none;
	}

	a {
		--bleed: var(--space-2-5);
		position: relative;
		display: grid;
		gap: var(--space-3);
		border-radius: var(--radius-md);
		color: inherit;
		text-decoration: none;
	}

	/* Like a row's highlight, it reaches past the cover. */
	a::before {
		content: '';
		position: absolute;
		inset: calc(var(--bleed) * -1);
		z-index: -1;
		border-radius: var(--radius-lg);
	}

	a:hover::before {
		background: color-mix(in oklch, var(--text-primary) 6%, transparent);
	}

	a:focus-visible {
		outline: 2px solid var(--border-focus);
		outline-offset: 4px;
	}

	@media (max-width: 47.99rem) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-5) var(--space-4);
		}

		a {
			--bleed: var(--space-2);
		}
	}
</style>
