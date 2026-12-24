<script lang="ts">
	import Dialog from '../parts/Dialog.svelte'
	import { buildPageHref } from '../routing/page-href'
	import { closeShare, share } from './share.svelte'

	const canShareNatively = typeof navigator.share === 'function'
	const isOpen = $derived(share.target !== undefined)
	const title = $derived(share.target?.title ?? '')
	const buildUrl = (path: string) => new URL(buildPageHref(path), window.location.origin).href
	const link = $derived(buildUrl(share.target?.path ?? '/'))

	// What an artist pastes into their own site.
	const embedCode = $derived.by(() => {
		const embedPath = share.target?.embedPath
		if (!embedPath) return ''
		const safeTitle = title.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
		return `<iframe src="${buildUrl(embedPath)}" width="100%" height="120" style="border:0;border-radius:12px" allow="autoplay" loading="lazy" title="${safeTitle}"></iframe>`
	})

	const handleNativeShare = async () => {
		try {
			await navigator.share({ title, url: link })
			closeShare()
		} catch (shareError) {
			// Closing the share sheet throws. Nothing to do.
			const wasDismissed = shareError instanceof DOMException && shareError.name === 'AbortError'
			if (!wasDismissed) console.warn('tracks: share failed', shareError)
		}
	}
</script>

{#snippet footer()}
	<z-button onclick={handleNativeShare}>Share to an app</z-button>
{/snippet}

<Dialog {isOpen} heading={`Share “${title}”`} onClose={closeShare} footer={canShareNatively ? footer : undefined}>
	<z-column gap="5">
		<z-field label="Link">
			<z-copy-field value={link}></z-copy-field>
		</z-field>
		{#if embedCode !== ''}
			<z-field label="Embed" description="Paste into any website.">
				<z-copy-field value={embedCode}></z-copy-field>
			</z-field>
		{/if}
	</z-column>
</Dialog>
