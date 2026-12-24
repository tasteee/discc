// Requests the page on screen is waiting for. The router
// holds the old page until they finish, or for a moment
// at most, so a quick load never flashes a placeholder.

const loads = new Set<Promise<unknown>>()

export const trackLoad = <T>(load: Promise<T>): Promise<T> => {
	loads.add(load)
	const forget = () => loads.delete(load)
	load.then(forget, forget)
	return load
}

export const settleLoads = async (limitMs: number) => {
	const settled = Promise.allSettled([...loads])
	const timeLimit = new Promise((resolve) => setTimeout(resolve, limitMs))
	await Promise.race([settled, timeLimit])
}
