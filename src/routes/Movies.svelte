<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte'
	import movies from '../constants/tmdb-ids.movies-datas.json'
	import { List, Trending, PageSelector } from '../lib/index.svelte'

	import { saveScroll, restoreScroll } from '../utils/scrollManager'

	const packSize = 20
	const length = movies.length
	const pages = Math.ceil(length / packSize)
	const storedPage = Number(sessionStorage.getItem('pageMovies'))
	let index: number =
		Number.isInteger(storedPage) && storedPage >= 1 && storedPage <= pages ? storedPage : 1
	let pageSelector: HTMLDivElement

	onMount(() => {
		restoreScroll('movies')
	})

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

	$: paginatedItems = movies.slice((index - 1) * packSize, index * packSize)
</script>

<svelte:head>
	<title>Movotopia | Movies</title>
</svelte:head>

<svelte:window on:scroll={() => saveScroll('movies')} />

<Trending type="movie" />
<h2 class="text-[1.2rem] text-center font-bold text-white mt-[10px]">
	Watched
</h2>
<div bind:this={pageSelector} class="scroll-mt-[60px]">
	<PageSelector {pages} {changeIndex} {index} {length} />
</div>
<List data={paginatedItems} type={'movie'} />
<PageSelector {pages} {changeIndex} {index} {length} />
