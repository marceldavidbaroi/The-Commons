<script lang="ts">
	import { untrack } from 'svelte';
	import AssetRepairsSection from '$lib/components/assets/AssetRepairsSection.svelte';
	import {
		ASSET_CATEGORY_PRESETS,
		ASSET_STATUSES,
		type Asset,
		type AssetStatus
	} from '$lib/types/assets';
	import { assetsStore } from '$lib/state/assets.svelte';
	import { formatBDT, formatDurationMonthsDays, getTodayIsoDate } from '$lib/utils/assets';

	interface Props {
		asset: Asset | null;
		onClose: () => void;
	}

	let { asset, onClose }: Props = $props();

	const isEdit = $derived(asset !== null);
	const initial = untrack(() => asset);

	// Initialized synchronously when the drawer mounts (parent keys by open/asset.id)
	let name = $state(initial?.name ?? '');
	let category = $state(initial?.category ?? 'general');
	let purchaseDate = $state(initial?.purchase_date ?? getTodayIsoDate());
	let purchasePrice = $state(initial ? String(initial.purchase_price) : '');
	let warrantyMonths = $state(initial ? String(initial.warranty_months) : '0');
	let targetMonths = $state(
		initial ? String(Math.max(1, Math.round((initial.target_days * 12) / 365))) : '36'
	);
	let status = $state<AssetStatus>(initial?.status ?? 'active');
	let retiredDate = $state(initial?.retired_date ?? '');
	let resaleAmount = $state(initial ? String(initial.resale_amount) : '0');
	let notes = $state(initial?.notes ?? '');

	let saving = $state(false);
	let deleting = $state(false);
	let confirmDelete = $state(false);
	let errorMsg = $state<string | null>(null);

	const estimatedTargetDays = $derived(
		Math.max(1, Math.round((Math.max(1, parseInt(targetMonths || '36', 10) || 36) * 365) / 12))
	);

	const estimatedPerDay = $derived.by(() => {
		const price = Number(purchasePrice);
		if (purchasePrice === '' || Number.isNaN(price) || price < 0) return null;
		const repairs = initial?.repair_cost ?? 0;
		const resale = status === 'sold' ? Math.max(0, Number(resaleAmount || '0') || 0) : 0;
		return (price + repairs - resale) / estimatedTargetDays;
	});

	async function handleSubmit(event: Event) {
		event.preventDefault();
		const trimmedName = name.trim();
		const trimmedPurchaseDate = purchaseDate.trim();
		const trimmedRetiredDate = retiredDate.trim();
		const parsedPrice = Number(purchasePrice);
		const parsedWarranty = Math.max(0, parseInt(warrantyMonths || '0', 10) || 0);
		const parsedTargetMonths = Math.max(1, parseInt(targetMonths || '36', 10) || 36);
		const computedTargetDays = Math.max(1, Math.round((parsedTargetMonths * 365) / 12));
		const parsedResale = status === 'sold' ? Math.max(0, Number(resaleAmount || '0') || 0) : 0;

		if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedPurchaseDate)) {
			errorMsg = 'Purchase date must be in YYYY-MM-DD format.';
			return;
		}

		if (status !== 'active' && trimmedRetiredDate && !/^\d{4}-\d{2}-\d{2}$/.test(trimmedRetiredDate)) {
			errorMsg = 'Retired date must be in YYYY-MM-DD format.';
			return;
		}

		if (!trimmedName || Number.isNaN(parsedPrice) || parsedPrice < 0) {
			errorMsg = 'Name, purchase date, and a valid purchase price are required.';
			return;
		}

		saving = true;
		errorMsg = null;
		try {
			const payload = {
				name: trimmedName,
				category: category.trim() || 'general',
				purchase_date: trimmedPurchaseDate,
				purchase_price: parsedPrice,
				warranty_months: parsedWarranty,
				target_days: computedTargetDays,
				status,
				retired_date: status === 'active' ? null : trimmedRetiredDate || null,
				resale_amount: parsedResale,
				notes: notes.trim() || null
			};

			if (asset) {
				await assetsStore.editAsset(asset.id, payload);
			} else {
				await assetsStore.addAsset(payload);
			}
			onClose();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to save asset';
		} finally {
			saving = false;
		}
	}

	async function handleDelete() {
		if (!asset) return;
		if (!confirmDelete) {
			confirmDelete = true;
			return;
		}

		deleting = true;
		errorMsg = null;
		try {
			await assetsStore.removeAsset(asset.id);
			onClose();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to delete asset';
		} finally {
			deleting = false;
		}
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="assets-drawer-backdrop" onclick={(e) => e.target === e.currentTarget && onClose()}>
	<aside class="assets-drawer" aria-label={isEdit ? 'Edit Asset' : 'Add Asset'}>
		<header class="assets-drawer-header">
			<h2 class="assets-drawer-title">{isEdit ? 'Edit Asset' : 'Add Asset'}</h2>
			<button type="button" class="assets-drawer-close" onclick={onClose} aria-label="Close drawer">
				×
			</button>
		</header>

		<form id="asset-drawer-form" class="assets-drawer-body" onsubmit={handleSubmit}>
			{#if errorMsg}
				<div class="assets-error">{errorMsg}</div>
			{/if}

			<div class="assets-form-grid">
				<div class="assets-field full">
					<label class="assets-label" for="asset-name">Name</label>
					<input
						id="asset-name"
						type="text"
						class="assets-input"
						placeholder="e.g. MacBook Pro 14"
						bind:value={name}
						required
					/>
				</div>

				<div class="assets-field">
					<label class="assets-label" for="asset-category">Category</label>
					<input
						id="asset-category"
						type="text"
						list="asset-category-presets"
						class="assets-input"
						bind:value={category}
					/>
					<datalist id="asset-category-presets">
						{#each ASSET_CATEGORY_PRESETS as preset (preset)}
							<option value={preset}></option>
						{/each}
					</datalist>
				</div>

				<div class="assets-field">
					<label class="assets-label" for="asset-purchase-date">Purchase Date (YYYY-MM-DD)</label>
					<input
						id="asset-purchase-date"
						type="text"
						inputmode="numeric"
						placeholder="YYYY-MM-DD"
						pattern="\d&#123;4&#125;-\d&#123;2&#125;-\d&#123;2&#125;"
						maxlength="10"
						class="assets-input"
						bind:value={purchaseDate}
						required
					/>
				</div>

				<div class="assets-field">
					<label class="assets-label" for="asset-price">Purchase Price (৳)</label>
					<input
						id="asset-price"
						type="number"
						step="0.01"
						min="0"
						class="assets-input"
						placeholder="0"
						bind:value={purchasePrice}
						required
					/>
				</div>

				<div class="assets-field">
					<label class="assets-label" for="asset-warranty">Warranty (Months)</label>
					<input
						id="asset-warranty"
						type="number"
						min="0"
						class="assets-input"
						bind:value={warrantyMonths}
					/>
				</div>

				<div class="assets-field">
					<label class="assets-label" for="asset-target-months">Target Lifespan (Months)</label>
					<input
						id="asset-target-months"
						type="number"
						min="1"
						class="assets-input"
						bind:value={targetMonths}
					/>
					{#if estimatedPerDay !== null}
						<span class="assets-cell-sub assets-num">
							Est. {formatBDT(estimatedPerDay, 1)}/day ({formatDurationMonthsDays(estimatedTargetDays)})
						</span>
					{/if}
				</div>

				<div class="assets-field">
					<label class="assets-label" for="asset-status">Status</label>
					<select
						id="asset-status"
						class="assets-select"
						bind:value={status}
						onchange={() => {
							if (status !== 'active' && !retiredDate) {
								retiredDate = getTodayIsoDate();
							}
						}}
					>
						{#each ASSET_STATUSES as st (st)}
							<option value={st}>{st}</option>
						{/each}
					</select>
				</div>

				{#if status !== 'active'}
					<div class="assets-field">
						<label class="assets-label" for="asset-retired-date">
							Retired Date (Optional, YYYY-MM-DD)
						</label>
						<input
							id="asset-retired-date"
							type="text"
							inputmode="numeric"
							placeholder="YYYY-MM-DD"
							pattern="\d&#123;4&#125;-\d&#123;2&#125;-\d&#123;2&#125;"
							maxlength="10"
							class="assets-input"
							bind:value={retiredDate}
						/>
					</div>
				{/if}

				{#if status === 'sold'}
					<div class="assets-field">
						<label class="assets-label" for="asset-resale">Resale Amount (৳)</label>
						<input
							id="asset-resale"
							type="number"
							step="0.01"
							min="0"
							class="assets-input"
							bind:value={resaleAmount}
						/>
					</div>
				{/if}

				<div class="assets-field full">
					<label class="assets-label" for="asset-notes">Notes</label>
					<textarea
						id="asset-notes"
						rows="2"
						class="assets-textarea"
						placeholder="Serial number, vendor, or details..."
						bind:value={notes}
					></textarea>
				</div>
			</div>

			{#if asset}
				<AssetRepairsSection assetId={asset.id} />
			{/if}
		</form>

		<footer class="assets-drawer-footer">
			{#if isEdit}
				<button
					type="button"
					class="assets-btn-danger"
					onclick={handleDelete}
					disabled={deleting || saving}
				>
					{deleting ? 'Deleting...' : confirmDelete ? 'Confirm Delete' : 'Delete'}
				</button>
			{/if}
			<div class="assets-drawer-footer-right">
				<button type="button" class="assets-btn-secondary" onclick={onClose} disabled={saving}>
					Cancel
				</button>
				<button
					type="submit"
					form="asset-drawer-form"
					class="assets-btn-primary"
					disabled={saving || deleting}
				>
					{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Asset'}
				</button>
			</div>
		</footer>
	</aside>
</div>
