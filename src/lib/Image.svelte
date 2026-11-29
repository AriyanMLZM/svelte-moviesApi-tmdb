<script lang="ts">
	import Icon from "@iconify/svelte"

	export let src: string
	export let alt: string
	let loading = true
	let imageError = false
</script>

<div
	class="relative flex h-full w-full items-center justify-center overflow-hidden bg-white/10"
>
	{#if !imageError}
		<img
			{src}
			{alt}
			class={`h-full w-full object-cover transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
			on:load={() => (loading = false)}
			on:error={() => {
				loading = false
				imageError = true
			}}
		/>
		{#if loading}
			<div class="absolute inset-0 animate-pulse bg-white/10" aria-hidden="true"></div>
		{/if}
	{:else}
		<Icon
			icon="clarity:image-solid"
			class="text-[1.8rem] text-[#111]"
		/>
	{/if}
</div>
