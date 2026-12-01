<script lang="ts">
	import { assetsStore } from '$lib/state/assets.svelte';
	import { formatBDT, getTodayIsoDate } from '$lib/utils/assets';

	interface Props {
		assetId: string;
	}

	let { assetId }: Props = $props();

	let repairDate = $state(getTodayIsoDate());
	let cost = $state('');
	let description = $state('');
	let saving = $state(false);
	let errorMsg = $state<string | null>(null);

	const repairs = $derived(assetsStore.repairsByAsset[assetId] ?? []);

	async function handleAddRepair(event: Event) {
		event.preventDefault();
		const trimmedDate = repairDate.trim();
		const numericCost = Number(cost);
		if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
			errorMsg = 'Repair date must be in YYYY-MM-DD format.';
			return;
		}
		if (Number.isNaN(numericCost) || numericCost < 0 || cost === '') {
			errorMsg = 'Enter a valid repair cost.';
			return;
		}

		saving = true;
		errorMsg = null;
		try {
			await assetsStore.addRepair({
				asset_id: assetId,
				repair_date: trimmedDate,
				cost: numericCost,
				description: description.trim() || null
			});
			cost = '';
			description = '';
			repairDate = getTodayIsoDate();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to add repair';
		} finally {
			saving = false;
		}
	}

	async function handleDeleteRepair(repairId: string) {
		errorMsg = null;
		try {
			await assetsStore.removeRepair(assetId, repairId);
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to delete repair';
		}
	}
</script>

<section class="assets-repairs-section" aria-label="Repairs">
	<div class="assets-repairs-header">
		<span>Repairs ({repairs.length})</span>
	</div>

	<form class="assets-repair-inline-form" onsubmit={handleAddRepair}>
		<div class="assets-field">
			<label class="assets-label" for="repair-date-input">Date (YYYY-MM-DD)</label>
			<input
				id="repair-date-input"
				type="text"
				inputmode="numeric"
				placeholder="YYYY-MM-DD"
				pattern="\d&#123;4&#125;-\d&#123;2&#125;-\d&#123;2&#125;"
				maxlength="10"
				class="assets-input"
				bind:value={repairDate}
				required
			/>
		</div>
		<div class="assets-field">
			<label class="assets-label" for="repair-cost-input">Cost (৳)</label>
			<input
				id="repair-cost-input"
				type="number"
				step="0.01"
				min="0"
				placeholder="0"
				class="assets-input"
				bind:value={cost}
				required
			/>
		</div>
		<div class="assets-field">
			<label class="assets-label" for="repair-desc-input">Note</label>
			<input
				id="repair-desc-input"
				type="text"
				placeholder="Battery, screen..."
				class="assets-input"
				bind:value={description}
			/>
		</div>
		<button type="submit" class="assets-btn-secondary" disabled={saving || cost === ''}>
			{saving ? '...' : '+ Add'}
		</button>
	</form>

	{#if errorMsg}
		<div class="assets-error">{errorMsg}</div>
	{/if}

	{#if assetsStore.repairsLoading && repairs.length === 0}
		<div class="assets-cell-sub">Loading repairs...</div>
	{:else if repairs.length === 0}
		<div class="assets-cell-sub">No repairs logged yet.</div>
	{:else}
		<div class="assets-repairs-list">
			{#each repairs as repair (repair.id)}
				<div class="assets-repair-row">
					<div class="assets-repair-meta">
						<span class="assets-num">{repair.repair_date}</span>
						{#if repair.description}
							<span class="assets-repair-desc">{repair.description}</span>
						{/if}
					</div>
					<div class="assets-repair-right">
						<strong class="assets-num">{formatBDT(repair.cost)}</strong>
						<button
							type="button"
							class="assets-repair-del"
							onclick={() => handleDeleteRepair(repair.id)}
							aria-label="Delete repair"
						>
							Delete
						</button>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</section>
