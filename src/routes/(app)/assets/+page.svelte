<script lang="ts">
	import { onMount } from 'svelte';
	import { assetsStore } from '$lib/state/assets.svelte';
	import type { Asset, AssetStatusTab } from '$lib/types/assets';
	import { formatBDT } from '$lib/utils/assets';
	import AssetsTable from '$lib/components/assets/AssetsTable.svelte';
	import AssetDrawer from '$lib/components/assets/AssetDrawer.svelte';

	let drawerOpen = $state(false);
	let selectedAssetId = $state<string | null>(null);
	let errorMsg = $state<string | null>(null);
	let searchDebounce: ReturnType<typeof setTimeout> | null = null;

	const selectedAsset = $derived(
		selectedAssetId ? (assetsStore.assets.find((a) => a.id === selectedAssetId) ?? null) : null
	);

	onMount(() => {
		assetsStore.loadInitial().catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to load assets';
		});
	});

	function openCreateDrawer() {
		selectedAssetId = null;
		drawerOpen = true;
	}

	function openEditDrawer(asset: Asset) {
		selectedAssetId = asset.id;
		drawerOpen = true;
		assetsStore.loadRepairs(asset.id).catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to load repairs';
		});
	}

	function closeDrawer() {
		drawerOpen = false;
		selectedAssetId = null;
	}

	function handleSearchInput(value: string) {
		assetsStore.search = value;
		if (searchDebounce) clearTimeout(searchDebounce);
		searchDebounce = setTimeout(() => {
			assetsStore.applyFilters().catch((err) => {
				errorMsg = err instanceof Error ? err.message : 'Failed to filter assets';
			});
		}, 250);
	}

	function handleStatusTab(tab: AssetStatusTab) {
		if (assetsStore.statusTab === tab) return;
		assetsStore.statusTab = tab;
		assetsStore.applyFilters().catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to filter assets';
		});
	}

	function handleCategoryChange(category: string) {
		assetsStore.categoryFilter = category;
		assetsStore.applyFilters().catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to filter assets';
		});
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && drawerOpen) {
			closeDrawer();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="assets-page">
	<!-- Tier 1: Header & Summary -->
	<header class="assets-header">
		<div class="assets-header-left">
			<h1 class="assets-title">Assets</h1>
			<div class="assets-summary-pills">
				<span class="assets-summary-pill">
					Active <strong>{assetsStore.summary.active_count}</strong>
				</span>
				<span class="assets-summary-pill">
					Total Invested <strong>{formatBDT(assetsStore.summary.total_purchase)}</strong>
				</span>
				<span class="assets-summary-pill">
					Repairs <strong>{formatBDT(assetsStore.summary.total_repair)}</strong>
				</span>
				<span class="assets-summary-pill">
					Recovered <strong>{formatBDT(assetsStore.summary.total_resale)}</strong>
				</span>
			</div>
		</div>
		<button type="button" class="assets-btn-primary" onclick={openCreateDrawer}>
			+ Add Asset
		</button>
	</header>

	<!-- Tier 2: Unified Inline Toolbar -->
	<div class="assets-toolbar">
		<input
			type="search"
			class="assets-search-input"
			placeholder="Search name or category..."
			value={assetsStore.search}
			oninput={(e) => handleSearchInput((e.currentTarget as HTMLInputElement).value)}
		/>

		<div class="assets-tabs" role="tablist" aria-label="Asset status filter">
			{#each [['all', 'All'], ['active', 'Active'], ['retired', 'Retired']] as [tabKey, label] (tabKey)}
				<button
					type="button"
					role="tab"
					aria-selected={assetsStore.statusTab === tabKey}
					class="assets-tab-btn"
					class:active={assetsStore.statusTab === tabKey}
					onclick={() => handleStatusTab(tabKey as AssetStatusTab)}
				>
					{label}
				</button>
			{/each}
		</div>

		<select
			class="assets-category-select"
			aria-label="Category filter"
			value={assetsStore.categoryFilter}
			onchange={(e) => handleCategoryChange((e.currentTarget as HTMLSelectElement).value)}
		>
			<option value="all">All categories</option>
			{#each assetsStore.categories as cat (cat)}
				<option value={cat}>{cat}</option>
			{/each}
		</select>

		<span class="assets-count-tally">
			{assetsStore.assets.length} / {assetsStore.summary.total_count}
		</span>
	</div>

	{#if errorMsg}
		<div class="assets-error">{errorMsg}</div>
	{/if}

	{#if assetsStore.loading && !assetsStore.initialized}
		<div class="assets-empty">Loading assets...</div>
	{:else if assetsStore.assets.length === 0}
		<div class="assets-empty">
			<p>No assets match the current filters.</p>
			<button
				type="button"
				class="assets-btn-primary"
				style="margin-top: 12px;"
				onclick={openCreateDrawer}
			>
				+ Add Asset
			</button>
		</div>
	{:else}
		<AssetsTable assets={assetsStore.assets} onSelect={openEditDrawer} />

		{#if assetsStore.hasMore}
			<div class="assets-load-more">
				<button
					type="button"
					class="assets-btn-secondary"
					disabled={assetsStore.loading}
					onclick={() => assetsStore.loadMore()}
				>
					{assetsStore.loading ? 'Loading...' : 'Load More'}
				</button>
			</div>
		{/if}
	{/if}
</div>

{#if drawerOpen}
	{#key selectedAssetId ?? 'new'}
		<AssetDrawer asset={selectedAsset} onClose={closeDrawer} />
	{/key}
{/if}
