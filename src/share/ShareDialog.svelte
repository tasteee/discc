<script lang="ts">
	import Dialog from '../parts/Dialog.svelte'
	import { buildShareUrl, closeShare, share } from './share.svelte'

	const isOpen = $derived(share.target !== undefined)
	const title = $derived(share.target?.title ?? '')
	const link = $derived(buildShareUrl(share.target?.path ?? '/'))

	// What an artist pastes into their own site.
	const embedCode = $derived.by(() => {
		const embedPath = share.target?.embedPath
		if (!embedPath) return ''
		const safeTitle = title.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
		return `<iframe src="${buildShareUrl(embedPath)}" width="100%" height="120" style="border:0;border-radius:12px" allow="autoplay" loading="lazy" title="${safeTitle}"></iframe>`
	})
</script>

<Dialog {isOpen} heading={`Share “${title}”`} onClose={closeShare}>
	<z-column gap="5">
		<z-column gap="2">
			<z-text size="sm" weight={500}>Link</z-text>
			<z-copy-field aria-label="Link" value={link}></z-copy-field>
		</z-column>
		{#if embedCode !== ''}
			<z-column gap="2">
				<z-text size="sm" weight={500}>Embed</z-text>
				<z-copy-field aria-label="Embed code" value={embedCode}></z-copy-field>
				<z-text size="sm" color="muted">Paste into any website.</z-text>
			</z-column>
		{/if}
	</z-column>
</Dialog>
