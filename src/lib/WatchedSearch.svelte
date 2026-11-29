<script lang="ts">
	import { createEventDispatcher } from 'svelte'

	type WatchedItem = {
		title: string
		date: string
	}

	export let items: WatchedItem[]
	export let filteredItems: WatchedItem[] = items

	const dispatch = createEventDispatcher<{ filterschange: void }>()
	let titleQuery = ''
	let fromYear: number | null | undefined
	let toYear: number | null | undefined

	$: yearRangeInvalid = fromYear != null && toYear != null && fromYear > toYear
	$: filteredItems = yearRangeInvalid
		? []
		: items.filter((item) => {
				const titleMatches = item.title
					.toLowerCase()
					.includes(titleQuery.trim().toLowerCase())
				const year = Number(item.date)
				const fromMatches =
					fromYear == null || (Number.isFinite(year) && year >= fromYear)
				const toMatches =
					toYear == null || (Number.isFinite(year) && year <= toYear)

				return titleMatches && fromMatches && toMatches
			})

	const filtersChanged = () => dispatch('filterschange')

	const clearFilters = () => {
		titleQuery = ''
		fromYear = undefined
		toYear = undefined
		filtersChanged()
	}
</script>

<section
	class="mx-[20px] my-[20px] rounded-[20px] bg-black/30 p-[16px] text-white sm:p-[20px]"
>
	<div class="grid grid-cols-1 gap-[12px] sm:grid-cols-3">
		<label class="flex flex-col gap-[6px] text-[0.85rem]">
			Title
			<input
				type="search"
				placeholder="Search titles"
				bind:value={titleQuery}
				on:input={filtersChanged}
				class="w-full rounded-[10px] border border-white/30 bg-black/40 px-[12px] py-[8px] text-white placeholder:text-white/50 focus:border-primary focus:outline-none"
			/>
		</label>
		<label class="flex flex-col gap-[6px] text-[0.85rem]">
			Year from
			<input
				type="number"
				min="0"
				max={toYear}
				placeholder="Any year"
				bind:value={fromYear}
				on:input={filtersChanged}
				class="w-full rounded-[10px] border border-white/30 bg-black/40 px-[12px] py-[8px] text-white placeholder:text-white/50 focus:border-primary focus:outline-none"
			/>
		</label>
		<label class="flex flex-col gap-[6px] text-[0.85rem]">
			Year to
			<input
				type="number"
				min={fromYear}
				max={new Date().getFullYear()}
				placeholder="Any year"
				bind:value={toYear}
				on:input={filtersChanged}
				class="w-full rounded-[10px] border border-white/30 bg-black/40 px-[12px] py-[8px] text-white placeholder:text-white/50 focus:border-primary focus:outline-none"
			/>
		</label>
	</div>
	{#if yearRangeInvalid}
		<p class="mt-[10px] text-[0.85rem] text-red-300" role="alert">
			The starting year must be earlier than the ending year.
		</p>
	{/if}
	<div class="flex items-center justify-end gap-[12px] mt-[20px]">
		<button
			type="button"
			on:click={clearFilters}
			class="text-[0.85rem] text-primary hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
		>
			Clear filters
		</button>
	</div>
</section>
