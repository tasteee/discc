<script lang="ts">
	import Artwork from '../parts/Artwork.svelte'
	import Icon from '../parts/Icon.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { openShare } from '../share/share.svelte'
	import { theme } from '../shell/theme.svelte'
	import { player } from './player'

	const track = $derived($player.track)
	const isActive = $derived($player.isPlaying || $player.isLoading)
	const progress = $derived($player.duration > 0 ? $player.currentTime / $player.duration : 0)

	const shareTrack = () => {
		if (!track?.href || track.visibility === 'private') return
		openShare({ title: track.title, path: track.href, embedPath: `/embed${track.href}` })
	}

	const handleShortcuts = (event: KeyboardEvent) => {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
		if (event.key === 'ArrowLeft') player.skipPrevious()
		else if (event.key === 'ArrowRight') player.next()
		else if (event.key === 'Escape') player.stop()
		else return
		event.preventDefault()
	}

	const attachSwipes = (bar: HTMLElement) => {
		const listeners = new AbortController()
		const { signal } = listeners
		type StartT = { id: number; x: number; y: number }
		let start: StartT | undefined
		let touchStart: StartT | undefined
		let ignoreClick = false

		const finishDrag = (x: number, y: number, suppressClick: () => void) => {
			const horizontal = Math.abs(x)
			const vertical = Math.abs(y)
			if (Math.max(horizontal, vertical) < 12) return
			suppressClick()
			if (horizontal >= 44 && horizontal > vertical * 1.25) {
				if (x < 0) player.next()
				else player.skipPrevious()
			} else if (y >= 24 && vertical > horizontal * 1.25) {
				player.stop()
			}
		}

		bar.addEventListener('touchstart', (event) => {
			const touch = event.touches.length === 1 ? event.touches[0] : undefined
			touchStart = touch && { id: touch.identifier, x: touch.clientX, y: touch.clientY }
		}, { passive: true, signal })
		bar.addEventListener('touchmove', (event) => {
			const touch = [...event.changedTouches].find((entry) => entry.identifier === touchStart?.id)
			if (!touch || !touchStart || !event.cancelable) return
			if (Math.hypot(touch.clientX - touchStart.x, touch.clientY - touchStart.y) >= 12) event.preventDefault()
		}, { passive: false, signal })
		bar.addEventListener('touchend', (event) => {
			const touch = [...event.changedTouches].find((entry) => entry.identifier === touchStart?.id)
			if (!touch || !touchStart) return
			const { x, y } = touchStart
			touchStart = undefined
			finishDrag(touch.clientX - x, touch.clientY - y, () => event.preventDefault())
		}, { passive: false, signal })
		bar.addEventListener('touchcancel', () => { touchStart = undefined }, { signal })

		bar.addEventListener('pointerdown', (event) => {
			if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return
			start = { id: event.pointerId, x: event.clientX, y: event.clientY }
			ignoreClick = false
		}, { signal })
		window.addEventListener('pointerup', (event) => {
			if (start?.id !== event.pointerId) return
			const { x, y } = start
			start = undefined
			finishDrag(event.clientX - x, event.clientY - y, () => { ignoreClick = true })
		}, { signal })

		window.addEventListener('pointercancel', (event) => {
			if (start?.id === event.pointerId) start = undefined
		}, { signal })
		window.addEventListener('blur', () => { start = undefined }, { signal })
		bar.addEventListener('keydown', handleShortcuts, { signal })
		bar.addEventListener('dragstart', (event) => event.preventDefault(), { signal })
		bar.addEventListener('click', (event) => {
			if (!ignoreClick || event.detail === 0) return
			ignoreClick = false
			event.preventDefault()
			event.stopPropagation()
		}, { capture: true, signal })

		return () => listeners.abort()
	}
</script>

{#if track}
	<section aria-label="Player" aria-keyshortcuts="ArrowLeft ArrowRight Escape">
		<z-surface class="bar" padding="0" data-theme={theme.opposite} {@attach attachSwipes}>
			<z-grid columns="minmax(0, 1fr) auto" gap="2" padding="2" padding-right="3" aligns-y="center">
				<z-link
					class="track-link"
					href={buildPageHref(track.href ?? '/')}
					tone="primary"
					underline="none"
					is-full-width
				>
					<Artwork src={track.artwork} width="2.75rem" />
					<z-column class="names" aligns-x="stretch">
						<z-text tag="span" weight={600}>{track.title}</z-text>
						<z-text tag="span" size="sm" color="muted">{track.artist}</z-text>
					</z-column>
				</z-link>
				<z-row gap="1" aligns-y="center">
					{#if track.href && track.visibility !== 'private'}
						<z-button kind="plain" is-icon aria-label="Share track" onclick={shareTrack}>
							<Icon name="share-network" />
						</z-button>
					{/if}
					<z-button kind="plain" is-icon aria-label={isActive ? 'Pause' : 'Play'} is-disabled={!track.src} onclick={player.toggle}>
						<Icon name={isActive ? 'pause' : 'play'} size="lg" />
					</z-button>
				</z-row>
				<z-progress class="progress" value={progress} max={1} aria-hidden="true"></z-progress>
			</z-grid>
			<z-visually-hidden role="status">{$player.error}</z-visually-hidden>
		</z-surface>
	</section>
{/if}

<style>
	section {
		position: fixed;
		inset: auto 0 0;
		z-index: var(--layer-toolbar);
		padding: 0 var(--space-8) calc(var(--space-4) + env(safe-area-inset-bottom));
		background: linear-gradient(transparent, var(--surface-page) 60%);
		pointer-events: none;
		animation: rise var(--motion-slow) var(--ease-enter);
	}

	.bar {
		--z-surface-bg: var(--surface-overlay);
		--z-surface-border-color: var(--border-strong);
		--z-surface-shadow: var(--shadow-overlay);
		position: relative;
		box-sizing: border-box;
		max-width: calc(72rem - var(--space-8) * 2);
		margin-inline: auto;
		overflow: clip;
		pointer-events: auto;
		touch-action: none;
		user-select: none;
	}

	.track-link::part(base) {
		width: 100%;
		min-width: 0;
		gap: var(--space-3);
	}

	.names {
		min-width: 0;
	}

	.names > z-text {
		overflow: clip;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.names > z-text::part(base) {
		line-height: var(--line-height-tight);
	}

	.progress {
		--z-progress-height: 2px;
		--z-progress-fill: var(--accent-secondary);
		--z-progress-track: transparent;
		--z-progress-radius: 0;
		position: absolute;
		inset: auto 0 0;
		pointer-events: none;
	}

	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 calc(var(--motion-distance-md) * var(--motion-travel));
		}
	}

	@media (max-width: 47.99rem) {
		section {
			padding: 0;
			background: none;
		}

		.bar {
			border-width: var(--control-border-width) 0 0;
			border-radius: 0;
			padding-bottom: env(safe-area-inset-bottom);
		}
	}
</style>
