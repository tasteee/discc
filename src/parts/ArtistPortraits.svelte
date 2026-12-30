<script lang="ts">
	import artistPortraits from '../assets/artist-portraits.webp'
	import { getHomeArtists } from '../data/catalog'
	import type { HomeArtistT } from '../data/types'
	import { player } from '../media/player'
	import Icon from './Icon.svelte'

	// Positions refer to the 4 × 2 image of placeholder portraits.
	// drop, depth and drift [x, y, z] are fractions of the portrait size. Each tile
	// drifts along its own line and sways on a separate clock, so no two move alike.
	// Depth curves the row toward the viewer at its ends, which opens it up in perspective.
	const portraits = [
		{ position: '0% 0%', tilt: -13, yaw: 16, drop: 0.16, depth: 0.45, drift: [0.03, -0.08, 0.2], roll: 2.4, driftTime: 6.1, swayTime: 8.3 },
		{ position: '33.333% 0%', tilt: -8, yaw: -12, drop: 0, depth: 0.2, drift: [-0.035, 0.07, 0.24], roll: -2, driftTime: 7.4, swayTime: 5.9 },
		{ position: '100% 0%', tilt: -5, yaw: 10, drop: 0.05, depth: 0.05, drift: [0.04, 0.06, -0.22], roll: 2.8, driftTime: 5.6, swayTime: 7.7 },
		{ position: '66.667% 0%', tilt: 1, yaw: -6, drop: -0.1, depth: -0.15, drift: [-0.025, -0.09, 0.18], roll: -2.2, driftTime: 8.2, swayTime: 6.4 },
		{ position: '0% 100%', tilt: 4, yaw: 11, drop: 0.04, depth: 0, drift: [-0.04, 0.075, -0.2], roll: 2, driftTime: 6.7, swayTime: 9.1 },
		{ position: '66.667% 100%', tilt: 9, yaw: -11, drop: -0.01, depth: 0.25, drift: [0.035, -0.065, 0.25], roll: -2.6, driftTime: 5.9, swayTime: 7.1 },
		{ position: '100% 100%', tilt: 13, yaw: -15, drop: 0.15, depth: 0.5, drift: [-0.03, -0.085, -0.18], roll: 2.2, driftTime: 7.8, swayTime: 6.8 }
	]

	let artists = $state<HomeArtistT[]>([])
	const playingId = $derived(($player.isPlaying || $player.isLoading) ? $player.track?.id : undefined)

	$effect(() => {
		const request = new AbortController()
		getHomeArtists(request.signal).then(
			(entries) => { if (!request.signal.aborted) artists = entries },
			(error) => { if (!request.signal.aborted) console.warn('discc: homepage artists unavailable', error) }
		)
		return () => request.abort()
	})
</script>

<div
	class="artist-portraits"
	role={artists.length ? 'group' : undefined}
	aria-label={artists.length ? 'Listen to artists on discc' : undefined}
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
			style:--yaw={`${portrait.yaw}deg`}
			style:--drop={portrait.drop}
			style:--depth={portrait.depth}
			style:--drift-x={portrait.drift[0]}
			style:--drift-y={portrait.drift[1]}
			style:--drift-z={portrait.drift[2]}
			style:--roll={`${portrait.roll}deg`}
			style:--drift-time={`${portrait.driftTime}s`}
			style:--sway-time={`${portrait.swayTime}s`}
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
		--portrait-size: clamp(2rem, 10vw, 7.5rem);
		--portrait-gap: calc(var(--portrait-size) * 0.2);
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--portrait-gap);
		isolation: isolate;
		perspective: calc(var(--portrait-size) * 8);
		min-width: 0;
		min-height: calc(var(--portrait-size) * 1.56);
	}

	.artist-tile {
		position: relative;
		flex: 0 0 var(--portrait-size);
		width: var(--portrait-size);
		transform-style: preserve-3d;
	}

	.artist-tile:has(.artist-button:hover, .artist-button:focus-visible) {
		z-index: 1;
	}

	.artist-button {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: var(--artist-photo-radius);
		background: none;
		color: white;
		cursor: pointer;
		transform-style: preserve-3d;
	}

	.portrait {
		display: block;
		position: relative;
		aspect-ratio: 1;
		border-radius: var(--artist-photo-radius);
		overflow: hidden;
		background: var(--surface-subtle) var(--portraits-image) var(--position) / 400% 200% no-repeat;
		box-shadow: 0 9px 20px -8px rgb(25 26 21 / 37%), 0 2px 7px -3px rgb(25 26 21 / 22%);
		transform-origin: center 65%;
		translate: 0 calc(var(--portrait-size) * var(--drop)) calc(var(--portrait-size) * var(--depth));
		transform: rotateZ(var(--tilt)) rotateY(var(--yaw)) rotateX(3deg);
		/* Negative delays start every tile partway through its own path. */
		animation:
			portrait-drift var(--drift-time) calc(var(--sway-time) * -0.7) ease-in-out infinite alternate,
			portrait-sway var(--sway-time) calc(var(--drift-time) * -0.6) ease-in-out infinite alternate;
	}

	@keyframes portrait-drift {
		from {
			translate:
				calc(var(--portrait-size) * var(--drift-x) * -1)
				calc(var(--portrait-size) * (var(--drop) - var(--drift-y)))
				calc(var(--portrait-size) * (var(--depth) - var(--drift-z)));
		}
		to {
			translate:
				calc(var(--portrait-size) * var(--drift-x))
				calc(var(--portrait-size) * (var(--drop) + var(--drift-y)))
				calc(var(--portrait-size) * (var(--depth) + var(--drift-z)));
		}
	}

	@keyframes portrait-sway {
		from {
			transform: rotateZ(calc(var(--tilt) - var(--roll))) rotateY(calc(var(--yaw) * 1.3)) rotateX(7deg);
		}
		to {
			transform: rotateZ(calc(var(--tilt) + var(--roll))) rotateY(calc(var(--yaw) * 0.4)) rotateX(-6deg);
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
