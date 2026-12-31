<script lang="ts">
	import artistPortraits from '../assets/artist-portraits.webp'
	import { getHomeArtists } from '../data/catalog'
	import type { HomeArtistT } from '../data/types'
	import { player } from '../media/player'
	import Icon from './Icon.svelte'

	// Positions refer to the 4 × 2 image of placeholder portraits.
	// drop, depth and drift [x, y, z] are fractions of the record size. Each record
	// drifts along its own line and tilts around a different resting angle.
	// Depth curves the row toward the viewer at its ends, which opens it up in perspective.
	const portraits = [
		{ position: '0% 0%', tilt: -13, yaw: 16, drop: 0.16, depth: 0.45, drift: [0.03, -0.08, 0.2], driftTime: 6.1 },
		{ position: '33.333% 0%', tilt: -8, yaw: -12, drop: 0, depth: 0.2, drift: [-0.035, 0.07, 0.24], driftTime: 7.4 },
		{ position: '100% 0%', tilt: -5, yaw: 10, drop: 0.05, depth: 0.05, drift: [0.04, 0.06, -0.22], driftTime: 5.6 },
		{ position: '66.667% 0%', tilt: 1, yaw: -6, drop: -0.1, depth: -0.15, drift: [-0.025, -0.09, 0.18], driftTime: 8.2 },
		{ position: '0% 100%', tilt: 4, yaw: 11, drop: 0.04, depth: 0, drift: [-0.04, 0.075, -0.2], driftTime: 6.7 },
		{ position: '66.667% 100%', tilt: 9, yaw: -11, drop: -0.01, depth: 0.25, drift: [0.035, -0.065, 0.25], driftTime: 5.9 },
		{ position: '100% 100%', tilt: 13, yaw: -15, drop: 0.15, depth: 0.5, drift: [-0.03, -0.085, -0.18], driftTime: 7.8 }
	]

	const vary = (amount: number) => (Math.random() * 2 - 1) * amount

	const animateTilt = (record: HTMLElement, tilt: number, yaw: number) => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)')
		let animation: Animation | undefined
		let shadeAngle = yaw > 0 ? -90 : 90

		const pose = (roll: number, turn: number, pitch: number): Keyframe => {
			const angle = Math.atan2(-turn, -pitch) * 180 / Math.PI
			// Keep the shadow moving across the shortest arc between poses.
			shadeAngle += ((angle - shadeAngle) % 360 + 540) % 360 - 180
			return {
				transform: `rotateZ(${roll}deg) rotateY(${turn}deg) rotateX(${pitch}deg)`,
				'--record-shade-angle': `${shadeAngle}deg`,
				'--record-shade-strength': Math.min(0.52, Math.hypot(turn, pitch) / 46)
			}
		}

		let current = pose(tilt, yaw, 3)
		const sway = () => {
			if (motion.matches) return
			const next = pose(tilt + vary(5), yaw * 0.57 + vary(13), vary(21))
			const previous = animation
			animation = record.animate([current, next], {
				duration: 4900 + vary(1700),
				easing: 'ease-in-out',
				fill: 'forwards'
			})
			current = next
			previous?.cancel()
			void animation.finished.then(sway, () => {})
		}

		const syncMotion = () => {
			animation?.cancel()
			current = pose(tilt, yaw, 3)
			sway()
		}

		motion.addEventListener('change', syncMotion)
		sway()
		return () => {
			motion.removeEventListener('change', syncMotion)
			animation?.cancel()
		}
	}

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

{#snippet vinyl(artist: HomeArtistT | undefined, isPlaying: boolean, portrait: typeof portraits[number])}
	<span class="vinyl" aria-hidden="true" {@attach (record) => animateTilt(record, portrait.tilt, portrait.yaw)}>
		<span class="label">
			{#if artist?.avatarUrl || artist?.track.artwork}
				<img
					class="artist-photo"
					src={artist.avatarUrl || artist.track.artwork}
					alt=""
					onerror={(event) => event.currentTarget.setAttribute('hidden', '')}
				/>
			{/if}
		</span>
		{#if artist}
			<span class="play-icon"><Icon name={isPlaying ? 'pause' : 'play'} size="sm" /></span>
		{/if}
	</span>
{/snippet}

<div
	class="artist-records"
	role={artists.length ? 'group' : undefined}
	aria-label={artists.length ? 'Listen to artists on discc' : undefined}
	aria-hidden={artists.length === 0}
	style:--portraits-image={`url("${artistPortraits}")`}
>
	{#each portraits as portrait, index (portrait.position)}
		{const artist = $derived(artists[index])}
		{const isPlaying = $derived(artist !== undefined && playingId === artist.track.id)}
		<div
			class="record-slot"
			style:--position={portrait.position}
			style:--tilt={`${portrait.tilt}deg`}
			style:--yaw={`${portrait.yaw}deg`}
			style:--drop={portrait.drop}
			style:--depth={portrait.depth}
			style:--drift-x={portrait.drift[0]}
			style:--drift-y={portrait.drift[1]}
			style:--drift-z={portrait.drift[2]}
			style:--drift-time={`${portrait.driftTime}s`}
		>
			{#if artist}
				<button
					type="button"
					class={['artist-button', { 'is-playing': isPlaying }]}
					aria-label={`${isPlaying ? 'Pause' : 'Play'} ${artist.track.title} by ${artist.track.artist}`}
					onclick={() => player.playTrack(artist.track)}
				>
					{@render vinyl(artist, isPlaying, portrait)}
				</button>
			{:else}
				{@render vinyl(undefined, false, portrait)}
			{/if}
		</div>
	{/each}
</div>

<style>
	@property --record-shade-angle {
		syntax: '<angle>';
		inherits: true;
		initial-value: 225deg;
	}

	@property --record-shade-strength {
		syntax: '<number>';
		inherits: true;
		initial-value: 0.24;
	}

	.artist-records {
		--record-size: clamp(3rem, 10vw, 7.75rem);
		--record-gap: calc(var(--record-size) * 0.18);
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--record-gap);
		isolation: isolate;
		perspective: calc(var(--record-size) * 9);
		min-height: calc(var(--record-size) * 1.47);
	}

	.record-slot {
		position: relative;
		flex: 0 0 var(--record-size);
		width: var(--record-size);
		transform-style: preserve-3d;
	}

	.record-slot:has(.artist-button:hover, .artist-button:focus-visible, .is-playing) {
		z-index: 1;
	}

	.artist-button {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: var(--radius-full);
		background: none;
		color: white;
		cursor: pointer;
		transform-style: preserve-3d;
	}

	.artist-button:focus-visible {
		outline: 2px solid var(--border-focus);
		outline-offset: 5px;
	}

	.vinyl {
		display: grid;
		place-items: center;
		position: relative;
		aspect-ratio: 1;
		border-radius: var(--radius-full);
		background:
			radial-gradient(circle closest-side, transparent 51%, #0005 54%, transparent 57% 65%, #0005 68%, transparent 71% 79%, #0005 82%, transparent 85% 92%, #0006 96%, #fff2 99%, transparent),
			conic-gradient(from 12deg, #16161d, #363541 45deg, #17161d 94deg, #25242d 132deg, #121217 172deg, #37353f 224deg, #17161d 270deg, #141319 324deg, #16161d);
		box-shadow: inset 0 0 0 1px #fff3, 0 13px 20px -10px #0a091967, 0 3px 7px -2px #0a09194a;
		transform-origin: center 65%;
		translate: 0 calc(var(--record-size) * var(--drop)) calc(var(--record-size) * var(--depth));
		transform: rotateZ(var(--tilt)) rotateY(var(--yaw)) rotateX(3deg);
		animation: record-drift var(--drift-time) calc(var(--drift-time) * -0.7) ease-in-out infinite alternate;
	}

	.vinyl::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: linear-gradient(var(--record-shade-angle), #020205 5%, #05050b88 29%, transparent 67%);
		opacity: var(--record-shade-strength);
	}

	@keyframes record-drift {
		from {
			translate:
				calc(var(--record-size) * var(--drift-x))
				calc(var(--record-size) * (var(--drop) - var(--drift-y)))
				calc(var(--record-size) * (var(--depth) - var(--drift-z)));
		}
		to {
			translate:
				calc(var(--record-size) * var(--drift-x) * -1)
				calc(var(--record-size) * (var(--drop) + var(--drift-y)))
				calc(var(--record-size) * (var(--depth) + var(--drift-z)));
		}
	}

	.label {
		position: relative;
		width: 48%;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: var(--radius-full);
		background: var(--surface-subtle) var(--portraits-image) var(--position) / 400% 200% no-repeat;
		box-shadow: 0 0 0 2px #0d0d12, 0 0 0 3px #fff2;
		animation: label-turn 9s linear infinite paused;
	}

	.label::after {
		content: '';
		position: absolute;
		inset: 47.5%;
		border-radius: var(--radius-full);
		background: #15141a;
		box-shadow: inset 0 1px 1px #000b, 0 0 0 1px #fff4;
	}

	@keyframes label-turn {
		to { transform: rotate(1turn); }
	}

	.artist-photo {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.play-icon {
		position: absolute;
		inset: auto 0 0 auto;
		display: grid;
		place-items: center;
		width: clamp(1.35rem, calc(var(--record-size) * 0.29), 2.25rem);
		aspect-ratio: 1;
		border-radius: var(--radius-full);
		background: #17161e;
		box-shadow: inset 0 0 0 1px #fff6, 0 2px 5px #0006;
		opacity: 0;
		scale: 0.85;
		transition: opacity var(--motion-fast), scale var(--motion-base) var(--ease-enter);
	}

	.artist-button:is(:hover, :focus-visible, .is-playing) .play-icon {
		opacity: 1;
		scale: 1;
	}

	.artist-button:is(:hover, :focus-visible, .is-playing) .vinyl {
		animation-play-state: paused;
	}

	.is-playing .label {
		animation-play-state: running;
		box-shadow: 0 0 0 2px #0d0d12, 0 0 0 3px var(--accent-secondary);
	}

	@media (prefers-reduced-motion: no-preference) {
		.vinyl {
			transition: scale var(--motion-base) var(--ease-enter);
		}

		.artist-button:is(:hover, :focus-visible, .is-playing) .vinyl {
			scale: 1.06;
		}
	}

	@media (hover: none) {
		.artist-button .play-icon {
			opacity: 1;
			scale: 1;
		}
	}

	@media (max-width: 36rem) {
		.artist-records {
			--record-size: min(18vw, 5.5rem);
			--record-gap: calc(var(--record-size) * 0.14);
			display: grid;
			grid-template-columns: repeat(8, calc((var(--record-size) - var(--record-gap)) / 2));
			row-gap: calc(var(--record-size) * 0.24);
			padding-block: var(--space-2);
		}

		.record-slot {
			grid-column: span 2;
		}

		.record-slot:nth-child(5) {
			grid-column: 2 / span 2;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.vinyl,
		.label {
			animation: none;
		}

		.play-icon {
			transition: none;
		}
	}
</style>
