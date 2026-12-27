<script lang="ts">
	import { onMount } from 'svelte';
	import '$lib/styles/pantry.css';
	import { pantryStore } from '$lib/state/pantry.svelte';
	import {
		PANTRY_ITEM_TYPES,
		PANTRY_TYPE_INFO,
		type CreatePantryItemPayload,
		type PantryItem,
		type PantryItemType,
		type PantryStatusTab,
		type UpdatePantryItemPayload
	} from '$lib/types/pantry';
	import PantryTable from '$lib/components/pantry/PantryTable.svelte';
	import PantryDrawer from '$lib/components/pantry/PantryDrawer.svelte';

	let drawerOpen = $state(false);
	let showTypeGuide = $state(false);
	let selectedItemId = $state<string | null>(null);
	let errorMsg = $state<string | null>(null);
	let searchDebounce: ReturnType<typeof setTimeout> | null = null;

	const selectedItem = $derived(
		selectedItemId ? (pantryStore.items.find((i) => i.id === selectedItemId) ?? null) : null
	);

	const tabs: Array<{ key: PantryStatusTab; label: string; count: () => number }> = [
		{ key: 'all', label: 'All', count: () => pantryStore.summary.total_count },
		{ key: 'out', label: 'Out', count: () => pantryStore.summary.out_count },
		{ key: 'low', label: 'Low', count: () => pantryStore.summary.low_count },
		{ key: 'stocked', label: 'Stocked', count: () => pantryStore.summary.stocked_count }
	];

	onMount(() => {
		pantryStore.loadInitial().catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to load pantry';
		});
	});

	function handleSearchInput(value: string) {
		pantryStore.search = value;
		if (searchDebounce) clearTimeout(searchDebounce);
		searchDebounce = setTimeout(() => {
			pantryStore.applyFilters().catch((err) => {
				errorMsg = err instanceof Error ? err.message : 'Failed to filter pantry';
			});
		}, 250);
	}

	function handleStatusTab(tab: PantryStatusTab) {
		if (pantryStore.statusTab === tab) return;
		pantryStore.statusTab = tab;
		pantryStore.applyFilters().catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to filter pantry';
		});
	}

	function handleTypeFilter(value: string) {
		pantryStore.typeFilter = value as PantryItemType | 'all';
		pantryStore.applyFilters().catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to filter pantry';
		});
	}

	async function handleCreate(payload: CreatePantryItemPayload) {
		await pantryStore.addItem(payload);
	}

	async function handleSaveCell(id: string, payload: UpdatePantryItemPayload) {
		await pantryStore.saveItem(id, payload);
	}

	async function handleDelete(id: string) {
		await pantryStore.removeItem(id);
	}

	function openCreateDrawer() {
		selectedItemId = null;
		drawerOpen = true;
	}

	function openDetailsDrawer(item: PantryItem) {
		selectedItemId = item.id;
		drawerOpen = true;
	}

	function closeDrawer() {
		drawerOpen = false;
		selectedItemId = null;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && drawerOpen) {
			closeDrawer();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="pantry-page">
	<!-- Tier 1: Header & Primary CTA -->
	<header class="pantry-header">
		<h1 class="pantry-title">Pantry</h1>
		<button type="button" class="pantry-btn-primary" onclick={openCreateDrawer}>
			+ Add Item
		</button>
	</header>

	<!-- Tier 2: Unified Inline Toolbar -->
	<div class="pantry-toolbar">
		<input
			type="search"
			class="pantry-search-input"
			placeholder="Search pantry items..."
			value={pantryStore.search}
			oninput={(e) => handleSearchInput((e.currentTarget as HTMLInputElement).value)}
		/>

		<div class="pantry-tabs" role="tablist" aria-label="Pantry stock status filter">
			{#each tabs as tab (tab.key)}
				<button
					type="button"
					role="tab"
					aria-selected={pantryStore.statusTab === tab.key}
					class="pantry-tab-btn"
					class:active={pantryStore.statusTab === tab.key}
					onclick={() => handleStatusTab(tab.key)}
				>
					<span>{tab.label}</span>
					<span class="pantry-tab-count">({tab.count()})</span>
				</button>
			{/each}
		</div>

		<span class="pantry-count-tally">
			{pantryStore.items.length} / {pantryStore.summary.total_count}
		</span>

		<select
			class="pantry-type-select"
			aria-label="Filter by item type"
			value={pantryStore.typeFilter}
			onchange={(e) => handleTypeFilter((e.currentTarget as HTMLSelectElement).value)}
		>
			<option value="all">All types</option>
			{#each PANTRY_ITEM_TYPES as t (t)}
				<option value={t}>{PANTRY_TYPE_INFO[t].label}</option>
			{/each}
		</select>

		<button
			type="button"
			class="pantry-btn-secondary pantry-guide-btn"
			aria-expanded={showTypeGuide}
			onclick={() => (showTypeGuide = !showTypeGuide)}
		>
			? Types
		</button>
	</div>

	{#if showTypeGuide}
		<div class="pantry-type-guide" role="region" aria-label="Pantry item type descriptions">
			<div class="pantry-type-guide-header">
				<span>Item Types</span>
				<button
					type="button"
					class="pantry-type-guide-close"
					aria-label="Close type guide"
					onclick={() => (showTypeGuide = false)}
				>
					×
				</button>
			</div>
			<div class="pantry-type-guide-grid">
				{#each PANTRY_ITEM_TYPES as t (t)}
					<div class="pantry-type-guide-item">
						<span class="pantry-type-pill">{PANTRY_TYPE_INFO[t].label}</span>
						<span class="pantry-type-guide-desc">{PANTRY_TYPE_INFO[t].description}</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	{#if errorMsg}
		<div class="pantry-error">{errorMsg}</div>
	{/if}

	{#if pantryStore.loading && !pantryStore.initialized}
		<div class="pantry-empty">Loading pantry...</div>
	{:else if pantryStore.items.length === 0}
		<div class="pantry-empty">
			<p>No pantry items match the current filters.</p>
			<button
				type="button"
				class="pantry-btn-primary"
				style="margin-top: 12px;"
				onclick={openCreateDrawer}
			>
				+ Add Item
			</button>
		</div>
	{:else}
		<PantryTable
			items={pantryStore.items}
			onSaveCell={handleSaveCell}
			onOpenDetails={openDetailsDrawer}
			onDelete={handleDelete}
			onError={(msg) => (errorMsg = msg)}
		/>

		{#if pantryStore.hasMore}
			<div class="pantry-load-more">
				<button
					type="button"
					class="pantry-btn-secondary"
					disabled={pantryStore.loading}
					onclick={() => pantryStore.loadMore()}
				>
					{pantryStore.loading ? 'Loading...' : 'Load More'}
				</button>
			</div>
		{/if}
	{/if}
</div>

{#if drawerOpen}
	{#key selectedItemId ?? 'new'}
		<PantryDrawer
			item={selectedItem}
			onClose={closeDrawer}
			onCreate={handleCreate}
			onUpdate={handleSaveCell}
			onDelete={handleDelete}
		/>
	{/key}
{/if}
