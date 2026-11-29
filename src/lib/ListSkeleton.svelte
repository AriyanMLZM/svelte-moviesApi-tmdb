<script lang="ts">
	export let count = 20
	export let variant: 'list' | 'trending' = 'list'

	$: placeholders = Array.from({ length: count }, (_, index) => index)
</script>

<section
	class={variant === 'trending'
		? 'grid grid-cols-3 md:grid-cols-6 gap-[20px] px-[20px] mb-[40px]'
		: 'grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-[1.2rem] pt-[30px] px-[20px] pb-[50px]'}
	aria-hidden="true"
>
	{#each placeholders as placeholder (placeholder)}
			<article
				class={variant === 'trending'
					? 'flex w-full flex-col gap-[10px] justify-between rounded-[20px] pb-[10px]'
					: 'flex w-full flex-col justify-between rounded-[20px] bg-black/30'}
			>
				<div
					class={`relative aspect-[2/3] w-full overflow-hidden bg-white/10 ${
						variant === 'trending' ? 'rounded-[20px]' : 'rounded-t-[20px]'
					}`}
				>
					<div class="absolute inset-0 animate-pulse bg-white/10"></div>
				</div>
				{#if variant === 'trending'}
					<div class="flex h-[30px] items-center justify-center px-[10px]">
						<div class="h-[10px] w-3/4 animate-pulse rounded bg-white/15"></div>
					</div>
				{:else}
					<div class="w-full space-y-[10px] px-[0.7rem] py-[10px]">
						<div class="h-[14px] w-4/5 animate-pulse rounded bg-white/15"></div>
						<div class="flex justify-between">
							<div class="h-[11px] w-1/4 animate-pulse rounded bg-white/15"></div>
							<div class="h-[11px] w-1/5 animate-pulse rounded bg-white/15"></div>
						</div>
				</div>
			{/if}
		</article>
	{/each}
</section>
