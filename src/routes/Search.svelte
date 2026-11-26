<script lang="ts">
	import { onDestroy, onMount } from 'svelte'
	import { BackButton } from '../lib/index.svelte'
	import SearchResults from '../lib/SearchResults.svelte'
	document.title = 'Movotopia | Search'

	let value: string = ''
	let debouncedValue: string = ''
	let year = ''
	let debouncedYear = ''
	let selectedType: 'movie' | 'tv' = 'movie'
	let inputEl: HTMLInputElement
	let debounceTimeout: ReturnType<typeof setTimeout> | undefined

	$: {
		if (debounceTimeout !== undefined) clearTimeout(debounceTimeout)
		debounceTimeout = setTimeout(() => {
			debouncedValue = value
			debouncedYear = year
		}, 500)
	}

	onMount(() => inputEl.focus())
	onDestroy(() => {
		if (debounceTimeout !== undefined) clearTimeout(debounceTimeout)
	})
</script>

<div class="px-[20px]">
	<BackButton />
</div>
<section class="flex w-full flex-wrap items-center justify-center gap-[12px] px-[20px] py-[16px]">
	<input
		class="bg-[#222] px-[20px] py-[5px] text-[0.9rem] w-[15rem] outline-none text-primary rounded-[20px] border-2 border-[#888]"
		type="text"
		placeholder="Search..."
		bind:value
		bind:this={inputEl}
	/>
	<label class="flex items-center gap-[8px] text-white text-[0.85rem]">
		<input
			class="w-[7rem] rounded-[20px] border-2 border-[#888] bg-[#222] px-[12px] py-[5px] text-primary outline-none"
			type="number"
			step="1"
			placeholder="Any year"
			bind:value={year}
		/>
	</label>
</section>
<div class="flex justify-center gap-[10px] px-[20px]">
	<button
		type="button"
		aria-pressed={selectedType === 'movie'}
		on:click={() => (selectedType = 'movie')}
		class={selectedType === 'movie'
			? 'rounded-[12px] bg-primary px-[20px] py-[8px] font-bold text-white'
			: 'rounded-[12px] bg-black/30 px-[20px] py-[8px] text-white hover:bg-white/20'}
	>
		Movies
	</button>
	<button
		type="button"
		aria-pressed={selectedType === 'tv'}
		on:click={() => (selectedType = 'tv')}
		class={selectedType === 'tv'
			? 'rounded-[12px] bg-primary px-[20px] py-[8px] font-bold text-white'
			: 'rounded-[12px] bg-black/30 px-[20px] py-[8px] text-white hover:bg-white/20'}
	>
		TV Shows
	</button>
</div>
<div class="min-h-screen">
	<SearchResults
		query={debouncedValue}
		year={debouncedYear}
		type={selectedType}
		title={selectedType === 'movie' ? 'Movies' : 'Shows'}
	/>
</div>
