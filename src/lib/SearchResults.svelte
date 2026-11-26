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
	export let year: string | number | null | undefined
	export let type: MediaType
	export let title: string

	let currentPage = 1
	let totalResults = 0
	let totalPages = 0
	let activeQuery = ''
	let activeYear: string | number | null | undefined = ''
	let activeType: MediaType = type
	let requestVersion = 0
	let requestController: AbortController | undefined
	let pageCache = new Map<number, SearchResultItem[]>()
	let pendingPages = new Set<number>()
	let pageErrors = new Map<number, Error>()
	let pageSelector: HTMLDivElement | undefined

	$: currentResults = pageCache.get(currentPage) ?? []
	$: isLoading = pendingPages.has(currentPage)
	$: currentError = pageErrors.get(currentPage)

	$: if (query !== activeQuery || year !== activeYear || type !== activeType) {
		activeQuery = query
		activeYear = year
		activeType = type
		startSearch(query, year)
	}

	onDestroy(() => requestController?.abort())

	const startSearch = (
		searchQuery: string,
		searchYear: string | number | null | undefined,
	) => {
		requestVersion += 1
		requestController?.abort()
		requestController = undefined
		currentPage = 1
		totalResults = 0
		totalPages = 0
		pageCache = new Map()
		pendingPages = new Set()
		pageErrors = new Map()

		if (!searchQuery.trim()) return

		requestController = new AbortController()
		void loadApiPage(1, searchQuery, searchYear, requestVersion, requestController.signal)
	}

	const loadApiPage = async (
		page: number,
		searchQuery: string,
		searchYear: string | number | null | undefined,
		version: number,
		signal: AbortSignal,
	) => {
		if (pageCache.has(page) || pendingPages.has(page)) return

		pendingPages = new Set(pendingPages).add(page)
		const nextErrors = new Map(pageErrors)
		nextErrors.delete(page)
		pageErrors = nextErrors

		try {
			const yearValue =
				typeof searchYear === 'number'
					? Number.isInteger(searchYear)
						? String(searchYear)
						: ''
					: String(searchYear ?? '').trim()
			const yearParameter =
				yearValue === ''
					? ''
					: `%26${type === 'movie' ? 'year' : 'primary_release_year'}=${encodeURIComponent(yearValue)}`
			const response = await fetch(
				`${import.meta.env.VITE_PROXY_API}https://api.themoviedb.org/3/search/${type}?api_key=${import.meta.env.VITE_TMDB_API_KEY}%26query=${encodeURIComponent(searchQuery)}${yearParameter}%26page=${page}`,
				{ signal },
			)
			if (!response.ok)
				throw new Error(`TMDB search failed (${response.status})`)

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
			totalPages = data.total_pages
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
		if (action === 'up') return currentPage === totalPages ? 1 : currentPage + 1
		return currentPage === 1 ? totalPages : currentPage - 1
	}

	const changePage = async (action: 'up' | 'down' | number) => {
		if (totalPages === 0) return

		currentPage = getPageIndex(action)
		let pageRequest: Promise<void> = Promise.resolve()
		if (
			!pageCache.has(currentPage) &&
			currentPage <= totalPages &&
			requestController
		) {
			pageRequest = loadApiPage(
				currentPage,
				activeQuery,
				activeYear,
				requestVersion,
				requestController.signal,
			)
		}

		await tick()
		pageSelector?.scrollIntoView({ behavior: 'smooth', block: 'start' })
		await pageRequest
	}
</script>

{#if query.trim()}
	<section>
		{#if totalResults > 0}
			<div bind:this={pageSelector} class="scroll-mt-[60px]">
				<PageSelector
					pages={totalPages}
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
			<List data={currentResults} {type} />
			<PageSelector
				pages={totalPages}
				changeIndex={changePage}
				index={currentPage}
				length={totalResults}
			/>
		{:else}
			<p class="py-[30px] text-center text-white">
				No {title.toLowerCase()} results found.
			</p>
		{/if}
	</section>
{/if}
