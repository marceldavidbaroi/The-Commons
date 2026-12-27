<script lang="ts">
	import { onMount } from 'svelte';
	import '$lib/styles/medicine.css';
	import { medicineStore } from '$lib/state/medicine.svelte';
	import {
		MEDICINE_ITEM_TYPES,
		MEDICINE_TYPE_INFO,
		type CreateMedicineItemPayload,
		type MedicineItem,
		type MedicineItemType,
		type MedicineStatusTab,
		type UpdateMedicineItemPayload
	} from '$lib/types/medicine';
	import MedicineTable from '$lib/components/medicine/MedicineTable.svelte';
	import MedicineDrawer from '$lib/components/medicine/MedicineDrawer.svelte';

	let drawerOpen = $state(false);
	let showTypeGuide = $state(false);
	let selectedItemId = $state<string | null>(null);
	let duplicateSource = $state<MedicineItem | null>(null);
	let errorMsg = $state<string | null>(null);
	let searchDebounce: ReturnType<typeof setTimeout> | null = null;

	const selectedItem = $derived(
		selectedItemId ? (medicineStore.items.find((i) => i.id === selectedItemId) ?? null) : null
	);

	const tabs: Array<{ key: MedicineStatusTab; label: string; count: () => number }> = [
		{ key: 'all', label: 'All', count: () => medicineStore.summary.total_count },
		{
			key: 'expiring_soon',
			label: 'Expiring Soon',
			count: () => medicineStore.summary.expiring_soon_count
		},
		{ key: 'expired', label: 'Expired', count: () => medicineStore.summary.expired_count },
		{ key: 'out', label: 'Out', count: () => medicineStore.summary.out_count }
	];

	onMount(() => {
		medicineStore.loadInitial().catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to load medicine inventory';
		});
	});

	function handleSearchInput(value: string) {
		medicineStore.search = value;
		if (searchDebounce) clearTimeout(searchDebounce);
		searchDebounce = setTimeout(() => {
			medicineStore.applyFilters().catch((err) => {
				errorMsg = err instanceof Error ? err.message : 'Failed to filter medicine';
			});
		}, 250);
	}

	function handleStatusTab(tab: MedicineStatusTab) {
		if (medicineStore.statusTab === tab) return;
		medicineStore.statusTab = tab;
		medicineStore.applyFilters().catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to filter medicine';
		});
	}

	function handleTypeFilter(value: string) {
		medicineStore.typeFilter = value as MedicineItemType | 'all';
		medicineStore.applyFilters().catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to filter medicine';
		});
	}

	async function handleCreate(payload: CreateMedicineItemPayload) {
		await medicineStore.addItem(payload);
	}

	async function handleSaveCell(id: string, payload: UpdateMedicineItemPayload) {
		await medicineStore.saveItem(id, payload);
	}

	async function handleDelete(id: string) {
		await medicineStore.removeItem(id);
	}

	async function handleConfirmDeduct(id: string, amount: number) {
		await medicineStore.confirmDeduction(id, amount);
	}

	async function handleSkipDeduct(id: string) {
		await medicineStore.skipPendingDeduction(id);
	}

	function openCreateDrawer() {
		selectedItemId = null;
		duplicateSource = null;
		drawerOpen = true;
	}

	function openDetailsDrawer(item: MedicineItem) {
		selectedItemId = item.id;
		duplicateSource = null;
		drawerOpen = true;
	}

	function openDuplicateDrawer(item: MedicineItem) {
		selectedItemId = null;
		duplicateSource = item;
		drawerOpen = true;
	}

	function closeDrawer() {
		drawerOpen = false;
		selectedItemId = null;
		duplicateSource = null;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && drawerOpen) {
			closeDrawer();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="medicine-page">
	<!-- Tier 1: Header & Primary CTA -->
	<header class="medicine-header">
		<h1 class="medicine-title">Medicine Corner</h1>
		<button type="button" class="medicine-btn-primary" onclick={openCreateDrawer}>
			+ Add Medicine
		</button>
	</header>

	<!-- Tier 2: Unified Inline Toolbar -->
	<div class="medicine-toolbar">
		<input
			type="search"
			class="medicine-search-input"
			placeholder="Search name or purpose..."
			value={medicineStore.search}
			oninput={(e) => handleSearchInput((e.currentTarget as HTMLInputElement).value)}
		/>

		<div class="medicine-tabs" role="tablist" aria-label="Medicine status filter">
			{#each tabs as tab (tab.key)}
				<button
					type="button"
					role="tab"
					aria-selected={medicineStore.statusTab === tab.key}
					class="medicine-tab-btn"
					class:active={medicineStore.statusTab === tab.key}
					onclick={() => handleStatusTab(tab.key)}
				>
					<span>{tab.label}</span>
					<span class="medicine-tab-count">({tab.count()})</span>
				</button>
			{/each}
		</div>

		<span class="medicine-count-tally">
			{medicineStore.items.length} / {medicineStore.summary.total_count}
		</span>

		<select
			class="medicine-type-select"
			aria-label="Filter by medicine type"
			value={medicineStore.typeFilter}
			onchange={(e) => handleTypeFilter((e.currentTarget as HTMLSelectElement).value)}
		>
			<option value="all">All types</option>
			{#each MEDICINE_ITEM_TYPES as t (t)}
				<option value={t}>{MEDICINE_TYPE_INFO[t].label}</option>
			{/each}
		</select>

		<button
			type="button"
			class="medicine-btn-secondary medicine-guide-btn"
			aria-expanded={showTypeGuide}
			onclick={() => (showTypeGuide = !showTypeGuide)}
		>
			? Types
		</button>
	</div>

	{#if showTypeGuide}
		<div class="medicine-type-guide" role="region" aria-label="Medicine type descriptions">
			<div class="medicine-type-guide-header">
				<span>Medicine & Supply Types</span>
				<button
					type="button"
					class="medicine-type-guide-close"
					aria-label="Close type guide"
					onclick={() => (showTypeGuide = false)}
				>
					×
				</button>
			</div>
			<div class="medicine-type-guide-grid">
				{#each MEDICINE_ITEM_TYPES as t (t)}
					<div class="medicine-type-guide-item">
						<span class="medicine-type-pill">{MEDICINE_TYPE_INFO[t].label}</span>
						<span class="medicine-type-guide-desc">{MEDICINE_TYPE_INFO[t].description}</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	{#if errorMsg}
		<div class="medicine-error">{errorMsg}</div>
	{/if}

	{#if medicineStore.loading && !medicineStore.initialized}
		<div class="medicine-empty">Loading medicine inventory...</div>
	{:else if medicineStore.items.length === 0}
		<div class="medicine-empty">
			<p>No medicine items match the current filters.</p>
			<button
				type="button"
				class="medicine-btn-primary"
				style="margin-top: 12px;"
				onclick={openCreateDrawer}
			>
				+ Add Medicine
			</button>
		</div>
	{:else}
		<MedicineTable
			items={medicineStore.items}
			onSaveCell={handleSaveCell}
			onConfirmDeduct={handleConfirmDeduct}
			onSkipDeduct={handleSkipDeduct}
			onOpenDetails={openDetailsDrawer}
			onDuplicate={openDuplicateDrawer}
			onDelete={handleDelete}
			onError={(msg) => (errorMsg = msg)}
		/>

		{#if medicineStore.hasMore}
			<div class="medicine-load-more">
				<button
					type="button"
					class="medicine-btn-secondary"
					disabled={medicineStore.loading}
					onclick={() => medicineStore.loadMore()}
				>
					{medicineStore.loading ? 'Loading...' : 'Load More'}
				</button>
			</div>
		{/if}
	{/if}
</div>

{#if drawerOpen}
	{#key selectedItemId ?? (duplicateSource ? `dup-${duplicateSource.id}` : 'new')}
		<MedicineDrawer
			item={selectedItem}
			initialDraft={duplicateSource
				? {
						name: duplicateSource.name,
						type: duplicateSource.type,
						purpose: duplicateSource.purpose,
						quantity: duplicateSource.quantity,
						unit: duplicateSource.unit,
						expiry_date: duplicateSource.expiry_date,
						intake_mode: duplicateSource.intake_mode,
						morning_dose: duplicateSource.morning_dose,
						evening_dose: duplicateSource.evening_dose,
						night_dose: duplicateSource.night_dose,
						instructions: duplicateSource.instructions,
						course_start_date: duplicateSource.course_start_date,
						course_end_date: duplicateSource.course_end_date
					}
				: null}
			onClose={closeDrawer}
			onCreate={handleCreate}
			onUpdate={handleSaveCell}
			onDelete={handleDelete}
		/>
	{/key}
{/if}
