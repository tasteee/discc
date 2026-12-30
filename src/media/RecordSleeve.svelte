<script lang="ts">
	import { cover as fadeOver, stayUnder } from '../views/track-change'

	// The sleeve stays sharp over a full-bleed copy of the artwork.
	// Two fixed highlights catch the grooves as the label turns beneath.
	// The record itself stays put between tracks, only its pictures change.
	const props: { artwork?: string; portrait: string; playing: boolean } = $props()
	let failed = $state<string[]>([])
	const cover = $derived([props.artwork, props.portrait].find(src => src && !failed.includes(src)))
	// A new object for every change. Keyed by address alone, skipping
	// there and back would revive the old layer underneath the newer one.
	const picture = $derived({ src: cover })
</script>

{#key picture}
	<div class="backdrop" in:fadeOver out:stayUnder>
		{#if cover}<img src={cover} alt="" fetchpriority="high" decoding="sync" />{/if}
	</div>
{/key}
<div class={['record', { playing: props.playing }]} aria-hidden="true" data-move>
	<div class="vinyl">
		<span class="label">
			{#key picture}
				<span class="layer" in:fadeOver out:stayUnder>
					{#if cover}<img src={cover} alt="" decoding="sync" />{/if}
				</span>
			{/key}
		</span>
	</div>
	<div class="sleeve">
		{#key picture}
			<div class="layer" in:fadeOver out:stayUnder>
				{#if cover}
					<img src={cover} alt="" fetchpriority="high" decoding="sync" onerror={(event) => failed.push(event.currentTarget.getAttribute('src') ?? '')} />
				{:else}
					<span>discc</span>
				{/if}
			</div>
		{/key}
	</div>
</div>

<style>
	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.backdrop {
		position: absolute;
		inset: -5%;
		width: 110%;
		height: 110%;
		z-index: -2;
		background: var(--backdrop);
	}

	.backdrop img {
		filter: blur(clamp(12px, 1.8vw, 32px)) saturate(1.25);
	}

	.record {
		position: relative;
		width: 100%;
		aspect-ratio: 1.34;
		filter: drop-shadow(0 2rem 2rem #0005);
	}

	.layer {
		position: absolute;
		inset: 0;
	}

	.sleeve {
		position: relative;
		height: 100%;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: 2.4%;
		box-shadow: 1px 3px 4px #0006, 12px 0 24px #0008;
	}

	.sleeve .layer {
		display: grid;
		place-items: center;
		background: radial-gradient(ellipse at 100% 0, #eac4bf, transparent 60%),
			linear-gradient(45deg, #241436, #865685 45%, #e49084);
	}

	.sleeve span {
		font: 700 clamp(2.5rem, 7vw, 6rem) / 1 var(--font-sans);
		letter-spacing: -0.075em;
	}

	.sleeve::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		box-shadow: inset 0 0 0 1px #ffffff30, inset 1px 0 2px #ffffff30, inset -1px -1px 1px #0003;
	}

	.vinyl {
		position: absolute;
		right: 0;
		top: 1.5%;
		height: 97%;
		aspect-ratio: 1;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background:
			repeating-radial-gradient(circle closest-side, transparent 0 1px, #0009 1.5px, #fff1 2px, transparent 3px),
			radial-gradient(circle closest-side, transparent 57%, #0009 58%, transparent 59% 75%, #000a 76%, transparent 77% 95%, #08080a 96%),
			conic-gradient(from 8deg, #0a090b 0deg, #151518 30deg, #44434a 47deg, #28272d 55deg, #08080a 83deg, #121216 100deg, #393940 116deg, #151519 132deg, #08080a 154deg 360deg);
		box-shadow: inset -1px 0 1px #ffffff70, inset 0 0 0 3px #08080a, inset 0 0 0 4px #ffffff40, 0 3px 4px #0008;
	}

	.label {
		position: relative;
		width: 37%;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: 50%;
		box-shadow: 0 0 0 4px #08080a, 0 0 0 5px #ffffff24;
		animation: turn 7s linear infinite paused;
	}

	.label .layer { background: #c887a1; }

	.playing .label {
		animation-play-state: running;
	}

	@media (prefers-reduced-motion: no-preference) {
		.vinyl { transition: translate 650ms cubic-bezier(0.2, 0.8, 0.2, 1); }
		.playing .vinyl { translate: 6%; }
	}

	@keyframes turn {
		to { transform: rotate(1turn); }
	}

	@media (prefers-reduced-motion: reduce) {
		.label { animation: none; }
	}

	@media (max-width: 62rem) and (orientation: portrait) {
		.record {
			width: min(100%, 133cqh, 30rem);
			justify-self: center;
		}
	}
</style>
