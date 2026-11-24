<script lang="ts">
	import { onDestroy, tick } from 'svelte'
	import ErrorMessage from './Error.svelte'
	import List from './List.svelte'
	import Loader from './Loader.svelte'
	import PageSelector from './PageSelector.svelte'

	type MediaType = 'movie' | 'tv'
	type ApiSearchItem = {
		id: number
		title?: string
		name?: string
		release_date?: string
		first_air_date?: string
		poster_path?: string | null
		vote_average?: number
	}
	type ApiSearchResponse = {
		page: number
		total_pages: number
		total_results: number
		results: ApiSearchItem[]
	}
	type SearchResultItem = {
		id: number
		title: string
		date: string
		poster: string
		rate: string | number
	}

	export let query: string
	export let type: MediaType
	export let title: string

	const uiPageSize = 10
	const apiPageSize = 20
	const uiPagesPerApiPage = apiPageSize / uiPageSize
	let currentPage = 1
	let totalResults = 0
	let apiTotalPages = 0
	let activeQuery = query
	let requestVersion = 0
	let requestController: AbortController | undefined
	let pageCache = new Map<number, SearchResultItem[]>()
	let pendingPages = new Set<number>()
	let pageErrors = new Map<number, Error>()
	let pageSelector: HTMLDivElement | undefined

	$: currentApiPage = Math.ceil(currentPage / uiPagesPerApiPage)
	$: uiTotalPages = Math.ceil(totalResults / uiPageSize)
	$: currentPageResults = pageCache.get(currentApiPage) ?? []
	$: visibleResults = currentPageResults.slice(
		((currentPage - 1) % uiPagesPerApiPage) * uiPageSize,
		((currentPage - 1) % uiPagesPerApiPage) * uiPageSize + uiPageSize,
	)
	$: isLoading = pendingPages.has(currentApiPage)
	$: currentError = pageErrors.get(currentApiPage)

	$: if (query !== activeQuery) {
		activeQuery = query
		startSearch(query)
	}

	onDestroy(() => requestController?.abort())

	const startSearch = (searchQuery: string) => {
		requestVersion += 1
		requestController?.abort()
		requestController = undefined
		currentPage = 1
		totalResults = 0
		apiTotalPages = 0
		pageCache = new Map()
		pendingPages = new Set()
		pageErrors = new Map()

		if (!searchQuery.trim()) return

		requestController = new AbortController()
		void loadApiPage(1, searchQuery, requestVersion, requestController.signal)
	}

	const loadApiPage = async (
		page: number,
		searchQuery: string,
		version: number,
		signal: AbortSignal,
	) => {
		if (pageCache.has(page) || pendingPages.has(page)) return

		pendingPages = new Set(pendingPages).add(page)
		const nextErrors = new Map(pageErrors)
		nextErrors.delete(page)
		pageErrors = nextErrors

		try {
			const response = await fetch(
				`${import.meta.env.VITE_PROXY_API}https://api.themoviedb.org/3/search/${type}?api_key=${import.meta.env.VITE_TMDB_API_KEY}%26query=${encodeURIComponent(searchQuery)}%26page=${page}`,
				{ signal },
			)
			if (!response.ok) throw new Error(`TMDB search failed (${response.status})`)

			const data = (await response.json()) as ApiSearchResponse
			if (version !== requestVersion) return

			const results = data.results.map((item) => ({
				id: item.id,
				title: item.title || item.name || '',
				date: (item.release_date || item.first_air_date || '').split('-')[0],
				poster: item.poster_path || '',
				rate: item.vote_average ? item.vote_average.toFixed(1) : 0,
			}))

			pageCache = new Map(pageCache).set(data.page || page, results)
			totalResults = data.total_results
			apiTotalPages = data.total_pages
		} catch (error) {
			if (version !== requestVersion || signal.aborted) return
			const searchError =
				error instanceof globalThis.Error
					? error
					: new globalThis.Error('Unable to load search results.')
			pageErrors = new Map(pageErrors).set(page, searchError)
		} finally {
			if (version === requestVersion) {
				const nextPendingPages = new Set(pendingPages)
				nextPendingPages.delete(page)
				pendingPages = nextPendingPages
			}
		}
	}

	const getPageIndex = (action: 'up' | 'down' | number) => {
		if (typeof action === 'number') return action
		if (action === 'up') return currentPage === uiTotalPages ? 1 : currentPage + 1
		return currentPage === 1 ? uiTotalPages : currentPage - 1
	}

	const changePage = async (action: 'up' | 'down' | number) => {
		if (uiTotalPages === 0) return

		currentPage = getPageIndex(action)
		const apiPage = Math.ceil(currentPage / uiPagesPerApiPage)
		let pageRequest: Promise<void> = Promise.resolve()
		if (!pageCache.has(apiPage) && apiPage <= apiTotalPages && requestController) {
			pageRequest = loadApiPage(
				apiPage,
				activeQuery,
				requestVersion,
				requestController.signal,
			)
		} else if (apiPage > apiTotalPages) {
			pageErrors = new Map(pageErrors).set(
				apiPage,
				new Error('This search page is not available from TMDB.'),
			)
		}

		await tick()
		pageSelector?.scrollIntoView({ behavior: 'smooth', block: 'start' })
		await pageRequest
	}
</script>

{#if query.trim()}
	<section>
		<h2 class="text-[1.2rem] text-white text-center">{title}</h2>
		{#if totalResults > 0}
			<div bind:this={pageSelector} class="scroll-mt-[60px]">
				<PageSelector
					pages={uiTotalPages}
					changeIndex={changePage}
					index={currentPage}
					length={totalResults}
				/>
			</div>
		{/if}
		{#if currentError}
			<ErrorMessage msg={currentError.message} />
		{:else if isLoading}
			<div class="w-full h-[250px]">
				<Loader />
			</div>
		{:else if totalResults > 0}
			<List data={visibleResults} {type} />
			<PageSelector
				pages={uiTotalPages}
				changeIndex={changePage}
				index={currentPage}
				length={totalResults}
			/>
		{:else}
			<p class="py-[30px] text-center text-white">No {title.toLowerCase()} results found.</p>
		{/if}
	</section>
{/if}
