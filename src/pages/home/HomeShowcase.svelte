<script lang="ts">
	import TrackRow from '../../media/TrackRow.svelte'
	import { siteHost } from '../../site'
	import { demoArtists, demoTracks } from '../../data/demo-catalog'

	// A sample artist page using the demo catalog.
	const artist = demoArtists[0]
	const tracks = demoTracks
	const pageAddress = `${siteHost}/${artist.slug}`
</script>

<figure class="home-showcase">
	<div class="home-showcase-bar">
		<span class="home-showcase-address">{pageAddress}</span>
	</div>
	<div class="home-showcase-page">
		<div class="home-showcase-artist">
			<z-avatar size="lg" name={artist.name} src={artist.avatarUrl}></z-avatar>
			<div class="home-showcase-identity">
				<span class="home-showcase-name">{artist.name}</span>
				<span class="home-showcase-bio">{artist.bio}</span>
			</div>
		</div>
		<div class="track-list">
			{#each tracks as track (track.id)}
				<TrackRow {track} queue={tracks} />
			{/each}
		</div>
	</div>
</figure>
