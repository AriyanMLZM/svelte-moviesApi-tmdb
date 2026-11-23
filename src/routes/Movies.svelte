<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte'
	import movies from '../constants/tmdb-ids.movies-datas.json'
	import { List, Trending, PageSelector, WatchedSearch } from '../lib/index.svelte'

	import { saveScroll, restoreScroll } from '../utils/scrollManager'

	const packSize = 20
	let filteredMovies = movies
	let length = movies.length
	let pages = Math.ceil(length / packSize)
	const storedPage = Number(sessionStorage.getItem('pageMovies'))
	let index: number =
		Number.isInteger(storedPage) && storedPage >= 1 && storedPage <= pages ? storedPage : 1
	let pageSelector: HTMLDivElement

	$: length = filteredMovies.length
	$: pages = Math.ceil(length / packSize)
	$: paginatedItems = filteredMovies.slice((index - 1) * packSize, index * packSize)

	onMount(() => {
		restoreScroll('movies')
	})

	const resetPage = () => {
		index = 1
		sessionStorage.setItem('pageMovies', '1')
	}

	const changeIndex = async (action: 'up' | 'down' | number) => {
		if (typeof action === 'number') {
			index = action
		} else {
			switch (action) {
				case 'up':
					index = index === pages ? 1 : index + 1
					break
				case 'down':
					index = index === 1 ? pages : index - 1
					break
			}
		}
		sessionStorage.setItem('pageMovies', index.toString())
		await tick()
		pageSelector.scrollIntoView({ behavior: 'smooth', block: 'start' })
	}
</script>

<svelte:head>
	<title>Movotopia | Movies</title>
</svelte:head>

<svelte:window on:scroll={() => saveScroll('movies')} />

<Trending type="movie" />
<h2 class="text-[1.2rem] text-center font-bold text-white mt-[10px]">
	Watched
</h2>
<WatchedSearch
	items={movies}
	bind:filteredItems={filteredMovies}
	on:filterschange={resetPage}
/>
{#if pages > 0}
	<div bind:this={pageSelector} class="scroll-mt-[60px]">
		<PageSelector {pages} {changeIndex} {index} {length} />
	</div>
{/if}
{#if length > 0}
	<List data={paginatedItems} type={'movie'} />
{:else}
	<p class="py-[30px] text-center text-white">No movies match these filters.</p>
{/if}
{#if pages > 0}
	<PageSelector {pages} {changeIndex} {index} {length} />
{/if}
