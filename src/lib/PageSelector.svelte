<script lang="ts">
	import Icon from '@iconify/svelte'

	export let pages: number
	export let changeIndex: (action: 'up' | 'down' | number) => void
	export let index: number
	export let length: number

	let windowWidth = 0
	$: maxVisiblePages = windowWidth < 640 ? 7 : windowWidth < 1024 ? 7 : 9
	$: pageNumbers = getVisiblePages(pages, index, maxVisiblePages)

	function getVisiblePages(
		totalPages: number,
		currentPage: number,
		maxPages: number,
	) {
		if (totalPages <= maxPages) {
			return Array.from({ length: totalPages }, (_, page) => page + 1)
		}

		const middleSlots = maxPages - 2
		const startPage = Math.max(
			2,
			Math.min(
				currentPage - Math.floor(middleSlots / 2),
				totalPages - middleSlots,
			),
		)
		const middlePages = Array.from(
			{ length: middleSlots },
			(_, page) => startPage + page,
		)

		return [1, ...middlePages, totalPages]
	}
</script>

<svelte:window bind:innerWidth={windowWidth} />

<nav
	class="flex flex-col items-center gap-[10px] p-[0.75rem] sm:p-[1.5rem]"
	aria-label="Pagination"
>
	<div
		class="flex w-full flex-wrap items-center justify-center gap-[4px] sm:justify-center sm:gap-[6px]"
	>
		<button
			on:click={() => changeIndex('down')}
			type="button"
			aria-label="Previous page"
			class="rounded-[10px] p-[2px] sm:p-[6px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
		>
			<Icon
				icon="ooui:next-rtl"
				class="text-white hover:text-primary active:text-primary text-[1.125rem] sm:text-[1.5rem]"
			/>
		</button>
		{#each pageNumbers as page, pageIndex (page)}
			{#if pageIndex > 0 && page - pageNumbers[pageIndex - 1] > 1}
				<span
					class="px-0 text-[10px] sm:px-[4px] sm:text-base text-white"
					aria-hidden="true"
				>
					...
				</span>
			{/if}
			<button
				on:click={() => changeIndex(page)}
				type="button"
				aria-label={`Go to page ${page}`}
				aria-current={index === page ? 'page' : undefined}
				class={index === page
					? 'min-w-[30px] h-[32px] sm:flex-none sm:min-w-[40px] sm:h-[40px] rounded-[10px] text-sm sm:text-base font-bold transition-colors bg-primary text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white'
					: 'min-w-[30px] h-[32px] sm:flex-none sm:min-w-[40px] sm:h-[40px] rounded-[10px] text-sm sm:text-base font-bold transition-colors bg-black/30 text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'}
			>
				{page}
			</button>
		{/each}
		<button
			on:click={() => changeIndex('up')}
			type="button"
			aria-label="Next page"
			class="rounded-[10px] p-[2px] sm:p-[6px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
		>
			<Icon
				icon="ooui:next-ltr"
				class="text-white hover:text-primary active:text-primary text-[1.125rem] sm:text-[1.5rem]"
			/>
		</button>
	</div>
	<p class="text-[1rem] text-white font-bold">
		Page {index} of {pages} | {length}
		{length === 1 ? 'item' : 'items'}
	</p>
</nav>
