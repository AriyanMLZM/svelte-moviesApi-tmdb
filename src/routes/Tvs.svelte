<script lang="ts">
	import { onMount, tick } from 'svelte'
	import tvs from '../constants/tmdb-ids.series-datas.json'
	import { List, Trending, PageSelector } from '../lib/index.svelte'
	import { restoreScroll, saveScroll } from '../utils/scrollManager'

	const packSize = 20
	const length = tvs.length
	const pages = Math.ceil(length / packSize)
	const storedPage = Number(sessionStorage.getItem('pageTvs'))
	let index: number =
		Number.isInteger(storedPage) && storedPage >= 1 && storedPage <= pages ? storedPage : 1
	let pageSelector: HTMLDivElement

	onMount(() => {
		restoreScroll('shows')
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
		sessionStorage.setItem('pageTvs', index.toString())
		await tick()
		pageSelector.scrollIntoView({ behavior: 'smooth', block: 'start' })
	}

	$: paginatedItems = tvs.slice((index - 1) * packSize, index * packSize)
</script>

<svelte:head>
	<title>Movotopia | Shows</title>
</svelte:head>

<svelte:window on:scroll={() => saveScroll('shows')} />

<Trending type="tv" />
<h2 class="text-[1.2rem] text-center font-bold text-white mt-[10px]">
	Watched
</h2>
<div bind:this={pageSelector} class="scroll-mt-[60px]">
	<PageSelector {pages} {changeIndex} {index} {length} />
</div>
<List data={paginatedItems} type={'tv'} />
<PageSelector {pages} {changeIndex} {index} {length} />
