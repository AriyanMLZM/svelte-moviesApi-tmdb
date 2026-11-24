<script lang="ts">
	import { onDestroy, onMount } from 'svelte'
	import { BackButton } from '../lib/index.svelte'
	import SearchResults from '../lib/SearchResults.svelte'
	document.title = 'Movotopia | Search'

	let value: string = ''
	let debouncedValue: string = ''
	let inputEl: HTMLInputElement
	let debounceTimeout: ReturnType<typeof setTimeout> | undefined

	$: {
		if (debounceTimeout !== undefined) clearTimeout(debounceTimeout)
		debounceTimeout = setTimeout(() => {
			debouncedValue = value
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
<section class="w-full h-[80px] flex-center">
	<input
		class="bg-[#222] px-[20px] py-[5px] text-[0.9rem] w-[15rem] outline-none text-primary rounded-[20px] border-2 border-[#888]"
		type="text"
		placeholder="Search..."
		bind:value
		bind:this={inputEl}
	/>
</section>
<div class="min-h-screen">
	<SearchResults query={debouncedValue} type="movie" title="Movies" />
	<SearchResults query={debouncedValue} type="tv" title="Shows" />
</div>
