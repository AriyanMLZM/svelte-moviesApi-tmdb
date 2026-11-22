// save pos of specific route on scroll
export const saveScroll = (route: string) => {
	sessionStorage.setItem(`scroll-${route}`, window.scrollY.toString())
}

// Wait until the route can reach the saved position before restoring it.
let isInitialRestore = true
let restoreObserver: MutationObserver | undefined
let restoreTimeout: ReturnType<typeof setTimeout> | undefined
let restoreFrame: number | undefined
export const restoreScroll = (route: string) => {
	restoreObserver?.disconnect()
	restoreObserver = undefined
	if (restoreTimeout !== undefined) clearTimeout(restoreTimeout)
	if (restoreFrame !== undefined) cancelAnimationFrame(restoreFrame)

	const savedScroll = sessionStorage.getItem(`scroll-${route}`)
	const isInitialCall = isInitialRestore
	isInitialRestore = false
	const restoreY = savedScroll === null ? 0 : Number(savedScroll)
	if (
		!Number.isFinite(restoreY) ||
		restoreY < 0 ||
		(isInitialCall && restoreY === 0)
	) {
		return Promise.resolve()
	}

	return new Promise<void>((resolve) => {
		let completed = false
		const finish = () => {
			if (completed) return
			completed = true
			restoreObserver?.disconnect()
			restoreObserver = undefined
			if (restoreTimeout !== undefined) clearTimeout(restoreTimeout)
			restoreTimeout = undefined
			restoreFrame = undefined

			const maxScroll = Math.max(
				0,
				document.documentElement.scrollHeight - window.innerHeight,
			)
			window.scrollTo({
				top: Math.min(restoreY, maxScroll),
				behavior: 'smooth',
			})
			resolve()
		}
		const restoreWhenReachable = () => {
			const maxScroll = Math.max(
				0,
				document.documentElement.scrollHeight - window.innerHeight,
			)
			if (maxScroll >= restoreY) finish()
		}

		restoreObserver = new MutationObserver(restoreWhenReachable)
		restoreObserver.observe(document.body, { childList: true, subtree: true })
		restoreTimeout = setTimeout(finish, 2000)
		restoreFrame = requestAnimationFrame(() => {
			restoreFrame = undefined
			restoreWhenReachable()
		})
	})
}

export const scrollTop = () => {
	requestAnimationFrame(() => {
		window.scrollTo({ top: 0, behavior: 'instant' })
	})
}

export const clearScrolls = (routes: string[]) => {
	if (routes) {
		routes.forEach((route) => {
			sessionStorage.removeItem(`scroll-${route}`)
		})
	}
}
