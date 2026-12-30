<script lang="ts">
	import Icon from '../parts/Icon.svelte'
	import { player } from './player'

	const repeat = $derived($player.repeat)
	const repeatIcon = $derived(repeat === 'one' ? 'repeat-once' : 'repeat')
	const repeatKind = $derived(repeat === 'off' ? 'ghost' : 'soft')
	const repeatLabel = $derived({ off: 'Repeat is off', all: 'Repeating the list', one: 'Repeating this track' }[repeat])
	const hasNext = $derived($player.index < $player.queue.length - 1 || repeat === 'all')
	const label = $derived(($player.isPlaying || $player.isLoading) ? 'Pause' : 'Play')
	const icon = $derived(($player.isPlaying || $player.isLoading) ? 'pause' : 'play')
</script>

<z-row gap="1" aligns-x="center" aligns-y="center">
	<z-button is-icon size="sm" kind="ghost" aria-label="Previous" onclick={player.previous}>
		<Icon name="skip-back" size="sm" />
	</z-button>
	<z-button is-icon aria-label={label} is-disabled={!$player.track?.src} onclick={player.toggle}>
		<Icon name={icon} />
	</z-button>
	<z-button is-icon size="sm" kind="ghost" aria-label="Next" is-disabled={!hasNext} onclick={player.next}>
		<Icon name="skip-forward" size="sm" />
	</z-button>
	<z-button is-icon size="sm" kind={repeatKind} aria-label={repeatLabel} onclick={player.cycleRepeat}>
		<Icon name={repeatIcon} size="sm" />
	</z-button>
</z-row>
