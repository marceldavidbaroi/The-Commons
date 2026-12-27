<script lang="ts">
	import {
		PANTRY_ITEM_TYPES,
		PANTRY_TYPE_INFO,
		PANTRY_UNIT_PRESETS,
		getPantryStatus,
		type CreatePantryItemPayload,
		type PantryItem,
		type PantryItemType,
		type UpdatePantryItemPayload
	} from '$lib/types/pantry';

	interface Props {
		item: PantryItem | null;
		onClose: () => void;
		onCreate: (payload: CreatePantryItemPayload) => Promise<void>;
		onUpdate: (id: string, payload: UpdatePantryItemPayload) => Promise<void>;
		onDelete: (id: string) => Promise<void>;
	}

	let { item, onClose, onCreate, onUpdate, onDelete }: Props = $props();

	const isEdit = $derived(item !== null);

	// Synchronously initialized defaults (parent keys drawer by selectedItemId ?? 'new')
	const init = (() => item)();
	let description = $state(init?.description ?? '');
	let itemType = $state<PantryItemType>(init?.type ?? 'food');
	let quantity = $state(init ? String(init.quantity) : '1');
	let unit = $state(init?.unit ?? 'pcs');
	let baseline = $state(init ? String(init.baseline) : '0');
	let expiryDate = $state(init?.expiry_date ?? '');

	let saving = $state(false);
	let deleting = $state(false);
	let confirmDelete = $state(false);
	let errorMsg = $state<string | null>(null);

	const previewStatus = $derived.by(() => {
		const q = Number(quantity);
		const b = Number(baseline);
		if (!Number.isFinite(q) || !Number.isFinite(b)) return 'out';
		return getPantryStatus(q, b);
	});

	function statusLabel(status: 'stocked' | 'low' | 'out'): string {
		if (status === 'stocked') return 'Stocked';
		if (status === 'low') return 'Low';
		return 'Out of Stock';
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		errorMsg = null;

		const trimmedDesc = description.trim();
		const trimmedUnit = unit.trim();
		const qtyNum = Number(quantity);
		const baseNum = Number(baseline);

		if (!trimmedDesc) {
			errorMsg = 'Description is required.';
			return;
		}
		if (!trimmedUnit) {
			errorMsg = 'Unit is required.';
			return;
		}
		if (!Number.isFinite(qtyNum) || qtyNum < 0) {
			errorMsg = 'Quantity must be 0 or greater.';
			return;
		}
		if (!Number.isFinite(baseNum) || baseNum < 0) {
			errorMsg = 'Baseline must be 0 or greater.';
			return;
		}

		const roundedQty = Math.round(qtyNum * 100) / 100;
		const roundedBase = Math.round(baseNum * 100) / 100;
		const nextExpiry = expiryDate.trim() || null;

		saving = true;
		try {
			if (item) {
				await onUpdate(item.id, {
					description: trimmedDesc,
					type: itemType,
					quantity: roundedQty,
					unit: trimmedUnit,
					baseline: roundedBase,
					expiry_date: nextExpiry
				});
			} else {
				await onCreate({
					description: trimmedDesc,
					type: itemType,
					quantity: roundedQty,
					unit: trimmedUnit,
					baseline: roundedBase,
					expiry_date: nextExpiry
				});
			}
			onClose();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to save item';
		} finally {
			saving = false;
		}
	}

	async function handleDelete() {
		if (!item) return;
		if (!confirmDelete) {
			confirmDelete = true;
			return;
		}
		deleting = true;
		errorMsg = null;
		try {
			await onDelete(item.id);
			onClose();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to delete item';
		} finally {
			deleting = false;
		}
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="pantry-drawer-backdrop"
	onclick={(e) => {
		if (e.target === e.currentTarget) onClose();
	}}
>
	<div class="pantry-drawer" role="dialog" aria-modal="true" aria-labelledby="pantry-drawer-title">
		<div class="pantry-drawer-header">
			<h2 id="pantry-drawer-title" class="pantry-drawer-title">
				{isEdit ? 'Pantry Item Details' : 'Add Pantry Item'}
			</h2>
			<button type="button" class="pantry-drawer-close" aria-label="Close" onclick={onClose}>
				×
			</button>
		</div>

		<form class="pantry-drawer-form" onsubmit={handleSubmit}>
			<div class="pantry-drawer-body">
				{#if errorMsg}
					<div class="pantry-error">{errorMsg}</div>
				{/if}

				<div class="pantry-field">
					<label for="pantry-drawer-desc" class="pantry-label">Description</label>
					<input
						id="pantry-drawer-desc"
						type="text"
						class="pantry-input"
						placeholder="e.g., Basmati Rice, Olive Oil"
						bind:value={description}
						required
					/>
				</div>

				<div class="pantry-field">
					<span class="pantry-label">Type</span>
					<div class="pantry-chip-group" role="radiogroup" aria-label="Item type">
						{#each PANTRY_ITEM_TYPES as t (t)}
							<button
								type="button"
								role="radio"
								aria-checked={itemType === t}
								class="pantry-chip"
								class:active={itemType === t}
								title={PANTRY_TYPE_INFO[t].description}
								onclick={() => (itemType = t)}
							>
								{PANTRY_TYPE_INFO[t].label}
							</button>
						{/each}
					</div>
					<span class="pantry-hint">{PANTRY_TYPE_INFO[itemType].description}</span>
				</div>

				<div class="pantry-field-row">
					<div class="pantry-field">
						<label for="pantry-drawer-qty" class="pantry-label">Quantity</label>
						<input
							id="pantry-drawer-qty"
							type="number"
							step="any"
							min="0"
							class="pantry-input"
							bind:value={quantity}
							required
						/>
					</div>

					<div class="pantry-field">
						<label for="pantry-drawer-baseline" class="pantry-label">Baseline</label>
						<input
							id="pantry-drawer-baseline"
							type="number"
							step="any"
							min="0"
							class="pantry-input"
							bind:value={baseline}
							required
						/>
					</div>
				</div>

				<div class="pantry-field">
					<span class="pantry-label">Unit</span>
					<div class="pantry-chip-group" role="radiogroup" aria-label="Quantity unit">
						{#if !PANTRY_UNIT_PRESETS.includes(unit as (typeof PANTRY_UNIT_PRESETS)[number])}
							<button
								type="button"
								role="radio"
								aria-checked={true}
								class="pantry-chip active"
								onclick={() => (unit = unit)}
							>
								{unit}
							</button>
						{/if}
						{#each PANTRY_UNIT_PRESETS as preset (preset)}
							<button
								type="button"
								role="radio"
								aria-checked={unit === preset}
								class="pantry-chip"
								class:active={unit === preset}
								onclick={() => (unit = preset)}
							>
								{preset}
							</button>
						{/each}
					</div>
				</div>

				<div class="pantry-field">
					<label for="pantry-drawer-expiry" class="pantry-label">Expiry Date (Optional)</label>
					<input
						id="pantry-drawer-expiry"
						type="date"
						class="pantry-input"
						bind:value={expiryDate}
					/>
				</div>

				<div class="pantry-meta-box">
					<div class="pantry-meta-row">
						<span>Indicator</span>
						<span class="pantry-status-badge status-{previewStatus}">
							<span class="pantry-status-dot"></span>
							{statusLabel(previewStatus)}
						</span>
					</div>
					{#if item}
						<div class="pantry-meta-row">
							<span>Added</span>
							<span>{new Date(item.created_at).toLocaleDateString()}</span>
						</div>
						<div class="pantry-meta-row">
							<span>Updated</span>
							<span>{new Date(item.updated_at).toLocaleDateString()}</span>
						</div>
					{/if}
				</div>
			</div>

			<div class="pantry-drawer-footer">
				{#if isEdit}
					<button
						type="button"
						class="pantry-btn-danger"
						disabled={deleting || saving}
						onclick={handleDelete}
					>
						{deleting ? 'Deleting...' : confirmDelete ? 'Confirm Delete' : 'Delete'}
					</button>
				{/if}

				<div class="pantry-drawer-footer-right">
					<button
						type="button"
						class="pantry-btn-secondary"
						onclick={onClose}
						disabled={saving || deleting}
					>
						Cancel
					</button>
					<button type="submit" class="pantry-btn-primary" disabled={saving || deleting}>
						{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Item'}
					</button>
				</div>
			</div>
		</form>
	</div>
</div>
