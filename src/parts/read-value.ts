export const readValue = (event: Event, maxLength?: number): string => {
	const { value } = (event as CustomEvent<{ value: string }>).detail
	if (maxLength === undefined || value.length <= maxLength) return value
	const limited = value.slice(0, maxLength)
	const field = event.currentTarget as HTMLElement & { value: string }
	field.value = limited
	return limited
}

export const readSelection = (event: Event): string => {
	const { value } = (event as CustomEvent<{ value?: string | string[] }>).detail
	return Array.isArray(value) ? value[0] ?? '' : value ?? ''
}
