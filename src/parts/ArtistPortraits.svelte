<script lang="ts">
	import artistPortraits from '../assets/artist-portraits.webp'
	import { getHomeArtists } from '../data/catalog'
	import type { HomeArtistT } from '../data/types'
	import { player } from '../media/player'
	import Icon from './Icon.svelte'

	// Positions refer to the 4 × 2 image of placeholder portraits.
	const portraits = [
		{ position: '0% 0%', tilt: -13, drop: 0.14, yaw: 14, drift: 0.8 },
		{ position: '33.333% 0%', tilt: -9, drop: 0.035, yaw: -11, drift: 3.4 },
		{ position: '100% 0%', tilt: -4, drop: -0.025, yaw: 8, drift: 2.2 },
		{ position: '66.667% 0%', tilt: -1, drop: -0.055, yaw: -4, drift: 4.9 },
		{ position: '0% 100%', tilt: 4, drop: -0.025, yaw: 9, drift: 1.6 },
		{ position: '66.667% 100%', tilt: 9, drop: 0.035, yaw: -9, drift: 5.2 },
		{ position: '100% 100%', tilt: 13, drop: 0.14, yaw: 13, drift: 2.9 }
	]

	let artists = $state<HomeArtistT[]>([])
	const playingId = $derived($player.isPlaying ? $player.track?.id : undefined)

	$effect(() => {
		const request = new AbortController()
		getHomeArtists(request.signal).then(
			(entries) => { if (!request.signal.aborted) artists = entries },
			(error) => { if (!request.signal.aborted) console.warn('tracks: homepage artists unavailable', error) }
		)
		return () => request.abort()
	})
</script>

<div
	class="artist-portraits"
	role={artists.length ? 'group' : undefined}
	aria-label={artists.length ? 'Listen to artists on Tracks' : undefined}
	aria-hidden={artists.length === 0}
	style:--portraits-image={`url("${artistPortraits}")`}
>
	{#each portraits as portrait, index (portrait.position)}
		{const artist = $derived(artists[index])}
		{const isPlaying = $derived(artist !== undefined && playingId === artist.track.id)}
		<div
			class="artist-tile"
			style:--position={portrait.position}
			style:--tilt={`${portrait.tilt}deg`}
			style:--drop={portrait.drop}
			style:--yaw={`${portrait.yaw}deg`}
			style:--drift-delay={`-${portrait.drift}s`}
			style:--drift-duration={`${7.2 + portrait.drift / 2}s`}
		>
			{#if artist}
				<button
					type="button"
					class={['artist-button', { 'is-playing': isPlaying }]}
					aria-label={`${isPlaying ? 'Pause' : 'Play'} ${artist.track.title} by ${artist.track.artist}`}
					onclick={() => player.playTrack(artist.track)}
				>
					<span class="portrait">
						{#if artist.avatarUrl || artist.track.artwork}
							<img
								class="artist-photo"
								src={artist.avatarUrl || artist.track.artwork}
								alt=""
								onerror={(event) => event.currentTarget.setAttribute('hidden', '')}
							/>
						{/if}
						<span class="play-overlay" aria-hidden="true">
							<span class="play-icon"><Icon name={isPlaying ? 'pause' : 'play'} size="sm" /></span>
						</span>
					</span>
				</button>
			{:else}
				<span class="portrait" aria-hidden="true"></span>
			{/if}
		</div>
	{/each}
</div>

<style>
	.artist-portraits {
		--portrait-size: clamp(2.75rem, 15vw, 8rem);
		--portrait-overlap: clamp(0.625rem, 3.35vw, 1.6rem);
		display: flex;
		align-items: center;
		justify-content: center;
		isolation: isolate;
		min-width: 0;
		min-height: calc(var(--portrait-size) * 1.56);
	}

	.artist-tile {
		position: relative;
		flex: 0 0 var(--portrait-size);
		width: var(--portrait-size);
		perspective: 680px;
	}

	.artist-tile + .artist-tile {
		margin-inline-start: calc(-1 * var(--portrait-overlap));
	}

	.artist-tile:has(.artist-button:hover, .artist-button:focus-visible) {
		z-index: 1;
	}

	.artist-button {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: clamp(0.375rem, 1.1vw, 0.875rem);
		background: none;
		color: white;
		cursor: pointer;
	}

	.portrait {
		--rest-y: calc(var(--portrait-size) * var(--drop));
		display: block;
		position: relative;
		aspect-ratio: 1;
		border-radius: clamp(0.375rem, 1.1vw, 0.875rem);
		overflow: hidden;
		background: var(--surface-subtle) var(--portraits-image) var(--position) / 400% 200% no-repeat;
		box-shadow: 0 9px 20px -8px rgb(25 26 21 / 37%), 0 2px 7px -3px rgb(25 26 21 / 22%);
		transform-origin: center 65%;
		transform: translate3d(0, var(--rest-y), 0) rotateZ(var(--tilt)) rotateY(var(--yaw)) rotateX(3deg);
		animation: portrait-float var(--drift-duration) var(--drift-delay) ease-in-out infinite alternate;
	}

	@keyframes portrait-float {
		0% {
			transform: translate3d(0, var(--rest-y), -7px) rotateZ(var(--tilt)) rotateY(var(--yaw)) rotateX(3deg);
		}
		64% {
			transform: translate3d(0, calc(var(--rest-y) - 7px), 8px) rotateZ(calc(var(--tilt) + 1.5deg)) rotateY(calc(var(--yaw) * 0.68)) rotateX(-2deg);
		}
		100% {
			transform: translate3d(0, calc(var(--rest-y) - 10px), 13px) rotateZ(calc(var(--tilt) + 1deg)) rotateY(calc(var(--yaw) * 0.8)) rotateX(-3deg);
		}
	}

	.artist-photo {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.play-overlay {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: rgb(9 12 10 / 58%);
		opacity: 0;
		transition: opacity var(--motion-fast) var(--ease-move);
	}

	.play-icon {
		display: grid;
		place-items: center;
		width: clamp(1.5rem, 4vw, 2.5rem);
		aspect-ratio: 1;
		border-radius: var(--radius-full);
		background: rgb(9 12 10 / 64%);
		border: 1px solid rgb(255 255 255 / 45%);
	}

	.artist-button:is(:hover, :focus-visible, .is-playing) .play-overlay {
		opacity: 1;
	}

	.artist-button:is(:hover, :focus-visible) .portrait {
		animation-play-state: paused;
	}

	@media (hover: none) {
		.artist-button .play-overlay {
			place-items: end center;
			padding: var(--space-1);
			background: transparent;
			opacity: 1;
		}

		.artist-button.is-playing .play-overlay {
			background: rgb(9 12 10 / 44%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.portrait {
			animation: none;
		}

		.play-overlay {
			transition: none;
		}
	}
</style>
