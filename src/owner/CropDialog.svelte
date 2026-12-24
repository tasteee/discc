<script lang="ts">
	import type { ZImageCropperElement } from '@tasteee/zest/z-image-cropper'

	import Dialog from '../parts/Dialog.svelte'

	type CropDialogPropsT = {
		file: File | undefined
		heading: string
		aspect: number
		shape: NonNullable<ZImageCropperElement['shape']>
		outputWidth: number
		onDone: (cropped: File) => void
		onClose: () => void
	}

	// Frames a picked image before it uploads. Only the
	// cropped part leaves the browser.
	const props: CropDialogPropsT = $props()
	let sourceUrl = $state('')
	let cropper: ZImageCropperElement
	let isReady = $state(false)
	let isSaving = $state(false)
	let failure = $state('')

	// Each new file gets its own address, released once
	// it's no longer shown.
	$effect(() => {
		const file = props.file
		if (!file) return
		const objectUrl = URL.createObjectURL(file)
		sourceUrl = objectUrl
		isReady = false
		failure = ''
		return () => URL.revokeObjectURL(objectUrl)
	})

	const isOpen = $derived(props.file !== undefined)
	const hasFailure = $derived(failure !== '')

	const buildCroppedName = (fileName: string): string => {
		const baseName = fileName.replace(/\.[^.]+$/, '')
		return `${baseName}.jpg`
	}

	const handleSave = async () => {
		const file = props.file
		const crop = cropper?.getCrop()
		if (!file || !crop) return
		isSaving = true
		failure = ''

		try {
			const canvas = cropper.toCanvas({ width: Math.max(1, Math.min(props.outputWidth, Math.round(crop.width))) })
			if (!canvas) throw new Error('The crop is unavailable')
			const blob = await new Promise<Blob>((resolve, reject) => {
				canvas.toBlob((result) => result ? resolve(result) : reject(new Error('The crop could not be saved')), 'image/jpeg', 0.9)
			})
			const cropped = new File([blob], buildCroppedName(file.name), { type: 'image/jpeg' })
			props.onDone(cropped)
		} catch (cropError) {
			console.error('tracks: crop failed', cropError)
			failure = "Couldn't crop this image. Try another file."
		} finally {
			isSaving = false
		}
	}
</script>

{#snippet footer()}
	<z-button kind="soft" onclick={props.onClose}>Cancel</z-button>
	<z-button is-loading={isSaving} is-disabled={!isReady} onclick={handleSave}>Use this</z-button>
{/snippet}

<Dialog size="lg" {isOpen} heading={props.heading} onClose={props.onClose} {footer}>
	<z-column gap="3">
		<z-image-cropper bind:this={cropper} src={sourceUrl} aspect={String(props.aspect)} shape={props.shape} alt={props.heading} onload={() => isReady = true}></z-image-cropper>
		<z-text size="sm" color="muted">Drag to move. Pinch, scroll, or use the slider to zoom.</z-text>
		{#if hasFailure}
			<z-alert tone="danger">{failure}</z-alert>
		{/if}
	</z-column>
</Dialog>
