<script lang="ts">
	import type { PlaylistT } from '../data/types'
	import { openDeletePlaylist, openEditPlaylist } from '../owner/owner-dialogs.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { buildPlaylistPath } from '../routing/routes'
	import { copyShareLink } from '../share/share.svelte'
	import ActionMenu from './ActionMenu.svelte'
	import type { ActionT } from './ActionMenu.svelte'
	import Artwork from './Artwork.svelte'
	import { formatTrackCount } from './format-count'
	import Icon from './Icon.svelte'
	import ReorderableList from './ReorderableList.svelte'
	import VisibilityBadge from './VisibilityBadge.svelte'

	const props: {
		playlists: PlaylistT[]
		isOwner?: boolean
		onMove?: (from: number, to: number) => void
	} = $props()

	const getPath = (playlist: PlaylistT) => buildPlaylistPath(playlist.artistSlug, playlist.slug)

	const buildActions = (playlist: PlaylistT, index: number): ActionT[] => {
		const { onMove } = props
		const actions: ActionT[] = []
		if (playlist.visibility !== 'private') {
			actions.push({ label: 'Copy link', run: () => copyShareLink({ title: playlist.name, path: getPath(playlist) }) })
		}
		if (props.isOwner) {
			actions.push({ label: 'Edit playlist', run: () => openEditPlaylist(playlist) })
			if (onMove && index > 0) actions.push({ label: 'Move up', run: () => onMove(index, index - 1) })
			if (onMove && index < props.playlists.length - 1) actions.push({ label: 'Move down', run: () => onMove(index, index + 1) })
			actions.push({ label: 'Delete playlist', run: () => openDeletePlaylist(playlist), isDanger: true })
		}
		return actions
	}
</script>

<ReorderableList label="Playlists" onMove={props.playlists.length > 1 ? props.onMove : undefined}>
	{#snippet children(hasHandle)}
		{#each props.playlists as playlist, index (playlist.id)}
			{const actions = $derived(buildActions(playlist, index))}
			<z-list-row is-clickable role="listitem">
				{#if hasHandle}
					<z-center class="drag-handle" min-height="var(--control-height-xs)" aria-hidden="true">
						<Icon name="dots-six-vertical" size="sm" />
					</z-center>
				{/if}
				<a class="is-grow" href={buildPageHref(getPath(playlist))}>
					<z-grid columns="auto minmax(0, 1fr) auto" gap="2" aligns-y="center">
						<Artwork src={playlist.coverUrl} width="2.75rem" fallbackIcon="playlist" />
						<z-column>
							<z-text tag="span" weight={500} color="strong">{playlist.name}</z-text>
							<z-text tag="span" size="sm" color="muted">{formatTrackCount(playlist.trackIds.length)}</z-text>
						</z-column>
						<VisibilityBadge visibility={playlist.visibility} />
					</z-grid>
				</a>
				{#if actions.length}
					<ActionMenu label={`More for ${playlist.name}`} {actions} />
				{/if}
			</z-list-row>
		{/each}
	{/snippet}
</ReorderableList>

<style>
	a {
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	a:focus-visible {
		outline: 2px solid var(--border-focus);
		outline-offset: var(--focus-ring-offset);
	}

	z-list-row > :global(z-menu) {
		flex: none;
	}

	.drag-handle {
		width: var(--control-height-xs);
		flex: none;
		cursor: grab;
	}
</style>
