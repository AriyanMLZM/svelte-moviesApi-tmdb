<script lang="ts">
	import { onMount, tick } from 'svelte'
	import tvs from '../constants/tmdb-ids.series-datas.json'
	import { List, Trending, PageSelector, WatchedSearch } from '../lib/index.svelte'
	import { restoreScroll, saveScroll } from '../utils/scrollManager'

	const packSize = 20
	let filteredTvs = tvs
	let length = tvs.length
	let pages = Math.ceil(length / packSize)
	const storedPage = Number(sessionStorage.getItem('pageTvs'))
	let index: number =
		Number.isInteger(storedPage) && storedPage >= 1 && storedPage <= pages ? storedPage : 1
	let pageSelector: HTMLDivElement

	$: length = filteredTvs.length
	$: pages = Math.ceil(length / packSize)
	$: paginatedItems = filteredTvs.slice((index - 1) * packSize, index * packSize)

	onMount(() => {
		restoreScroll('shows')
	})

	const resetPage = () => {
		index = 1
		sessionStorage.setItem('pageTvs', '1')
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
		sessionStorage.setItem('pageTvs', index.toString())
		await tick()
		pageSelector.scrollIntoView({ behavior: 'smooth', block: 'start' })
	}
</script>

<svelte:head>
	<title>Movotopia | Shows</title>
</svelte:head>

<svelte:window on:scroll={() => saveScroll('shows')} />

<Trending type="tv" />
<h2 class="text-[1.2rem] text-center font-bold text-white mt-[10px]">
	Watched
</h2>
<WatchedSearch
	items={tvs}
	bind:filteredItems={filteredTvs}
	on:filterschange={resetPage}
/>
{#if pages > 0}
	<div bind:this={pageSelector} class="scroll-mt-[60px]">
		<PageSelector {pages} {changeIndex} {index} {length} />
	</div>
{/if}
{#if length > 0}
	<List data={paginatedItems} type={'tv'} />
{:else}
	<p class="py-[30px] text-center text-white">No shows match these filters.</p>
{/if}
{#if pages > 0}
	<PageSelector {pages} {changeIndex} {index} {length} />
{/if}
