<script lang="ts">
	import type { PlaylistT } from '../data/types'
	import { buildPageHref } from '../routing/page-href'
	import { buildPlaylistPath } from '../routing/routes'
	import Artwork from './Artwork.svelte'
	import { formatTrackCount } from './format-count'
	import VisibilityBadge from './VisibilityBadge.svelte'

	// An artist's playlists next to their tracks, in rows of
	// the same height. A long list scrolls on its own, and is
	// never taller than a full page of tracks.
	const props: { playlists: PlaylistT[] } = $props()
	const buildHref = (playlist: PlaylistT) => buildPageHref(buildPlaylistPath(playlist.artistSlug, playlist.slug))
</script>

<z-scroll-area max-height="38.0625rem">
	<ul>
		{#each props.playlists as playlist (playlist.id)}
			<li>
				<a href={buildHref(playlist)}>
					<Artwork src={playlist.coverUrl} width="2.75rem" fallbackIcon="playlist" />
					<span class="names">
						<z-text tag="span" weight={500} color="strong">{playlist.name}</z-text>
						<z-text tag="span" size="sm" color="muted">{formatTrackCount(playlist.trackIds.length)}</z-text>
					</span>
					<VisibilityBadge visibility={playlist.visibility} />
				</a>
			</li>
		{/each}
	</ul>
</z-scroll-area>

<style>
	/* Wider than its column by the highlight's reach, so
	   scrolling doesn't cut the highlight off. */
	z-scroll-area {
		--bleed: var(--space-4);
		margin-inline: calc(var(--bleed) * -1);
	}

	ul {
		margin: 0;
		padding: 0 var(--bleed);
		list-style: none;
	}

	li {
		--line: var(--border-default);
	}

	li + li {
		border-top: 1px solid var(--line);
	}

	/* Hairlines give way around a lit row. */
	li:hover,
	li:hover + li {
		--line: transparent;
	}

	a {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: var(--space-3);
		align-items: center;
		margin-inline: calc(var(--bleed) * -1);
		padding: var(--space-2) var(--bleed);
		border-radius: var(--radius-lg);
		color: inherit;
		text-decoration: none;
	}

	a:hover {
		background: color-mix(in oklch, var(--text-primary) 5%, transparent);
	}

	a:focus-visible {
		outline: 2px solid var(--border-focus);
		outline-offset: -2px;
	}

	.names {
		display: grid;
		min-width: 0;
	}

	.names > :global(z-text)::part(base) {
		line-height: 1.35;
	}
</style>
