<script lang="ts">
	import DatePicker from '$lib/components/DatePicker.svelte';
	import {
		MEDICINE_ITEM_TYPES,
		MEDICINE_TYPE_INFO,
		MEDICINE_UNIT_PRESETS,
		formatIsoDateInput,
		getMedicineStatus,
		normalizeExpiryDate,
		type CreateMedicineItemPayload,
		type MedicineItem,
		type MedicineItemType,
		type MedicineStatus,
		type UpdateMedicineItemPayload
	} from '$lib/types/medicine';

	interface Props {
		item: MedicineItem | null;
		initialDraft?: Partial<CreateMedicineItemPayload> | null;
		onClose: () => void;
		onCreate: (payload: CreateMedicineItemPayload) => Promise<void>;
		onUpdate: (id: string, payload: UpdateMedicineItemPayload) => Promise<void>;
		onDelete: (id: string) => Promise<void>;
	}

	let { item, initialDraft = null, onClose, onCreate, onUpdate, onDelete }: Props = $props();

	const isEdit = $derived(item !== null);

	// Synchronously initialized defaults (parent keys drawer by selectedItemId / duplicateSource / 'new')
	const init = (() => item)();
	const draft = (() => initialDraft)();
	let name = $state(init?.name ?? draft?.name ?? '');
	let itemType = $state<MedicineItemType>(init?.type ?? draft?.type ?? 'pill');
	let purpose = $state(init?.purpose ?? draft?.purpose ?? '');
	let quantity = $state(
		init ? String(init.quantity) : draft?.quantity !== undefined ? String(draft.quantity) : '1'
	);
	let unit = $state(init?.unit ?? draft?.unit ?? MEDICINE_TYPE_INFO.pill.defaultUnit);
	let unitManuallyEdited = $state(init !== null || Boolean(draft?.unit));
	let expiryDate = $state(init?.expiry_date ?? draft?.expiry_date ?? '');

	let saving = $state(false);
	let deleting = $state(false);
	let confirmDelete = $state(false);
	let errorMsg = $state<string | null>(null);

	const previewStatus = $derived.by(() => {
		const q = Number(quantity);
		const safeQ = Number.isFinite(q) ? q : 0;
		const trimmedExp = expiryDate.trim();
		const exp = trimmedExp ? normalizeExpiryDate(trimmedExp) : null;
		return getMedicineStatus(exp, safeQ);
	});

	function statusLabel(status: MedicineStatus): string {
		if (status === 'expired') return 'Expired';
		if (status === 'expiring_soon') return 'Expiring Soon (≤ 30 days)';
		if (status === 'out') return 'Out of Stock';
		return 'OK';
	}

	function formatShortDate(iso: string): string {
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) return '—';
		return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
	}

	function handleTypeSelect(nextType: MedicineItemType) {
		itemType = nextType;
		if (!unitManuallyEdited) {
			unit = MEDICINE_TYPE_INFO[nextType].defaultUnit;
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		errorMsg = null;

		const trimmedName = name.trim();
		const trimmedUnit = unit.trim();
		const qtyNum = Number(quantity);

		if (!trimmedName) {
			errorMsg = 'Name is required.';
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

		const trimmedExpiry = expiryDate.trim();
		let nextExpiry: string | null = null;
		if (trimmedExpiry) {
			nextExpiry = normalizeExpiryDate(trimmedExpiry);
			if (!nextExpiry) {
				errorMsg = 'Expiry date must be YYYY-MM or YYYY-MM-DD.';
				return;
			}
		}

		const roundedQty = Math.round(qtyNum * 100) / 100;
		const nextPurpose = purpose.trim() || null;

		saving = true;
		try {
			if (item) {
				await onUpdate(item.id, {
					name: trimmedName,
					type: itemType,
					purpose: nextPurpose,
					quantity: roundedQty,
					unit: trimmedUnit,
					expiry_date: nextExpiry
				});
			} else {
				await onCreate({
					name: trimmedName,
					type: itemType,
					purpose: nextPurpose,
					quantity: roundedQty,
					unit: trimmedUnit,
					expiry_date: nextExpiry
				});
			}
			onClose();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to save medicine item';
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
			errorMsg = err instanceof Error ? err.message : 'Failed to delete medicine item';
		} finally {
			deleting = false;
		}
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="medicine-drawer-backdrop"
	onclick={(e) => {
		if (e.target === e.currentTarget) onClose();
	}}
>
	<div class="medicine-drawer" role="dialog" aria-modal="true" aria-labelledby="medicine-drawer-title">
		<div class="medicine-drawer-header">
			<h2 id="medicine-drawer-title" class="medicine-drawer-title">
				{isEdit ? 'Medicine Details' : 'Add Medicine'}
			</h2>
			<button type="button" class="medicine-drawer-close" aria-label="Close drawer" onclick={onClose}>
				×
			</button>
		</div>

		<form class="medicine-drawer-body" onsubmit={handleSubmit} id="medicine-drawer-form">
			{#if errorMsg}
				<div class="medicine-error">{errorMsg}</div>
			{/if}

			<div class="medicine-field">
				<label class="medicine-label" for="med-name">Name</label>
				<input
					id="med-name"
					type="text"
					class="medicine-input"
					placeholder="e.g., Ibuprofen 400mg, Adhesive Bandages"
					bind:value={name}
					required
				/>
			</div>

			<div class="medicine-field">
				<span class="medicine-label">Type</span>
				<div class="medicine-chip-group" role="radiogroup" aria-label="Medicine type">
					{#each MEDICINE_ITEM_TYPES as t (t)}
						<button
							type="button"
							role="radio"
							aria-checked={itemType === t}
							class="medicine-chip"
							class:active={itemType === t}
							title={MEDICINE_TYPE_INFO[t].description}
							onclick={() => handleTypeSelect(t)}
						>
							{MEDICINE_TYPE_INFO[t].label}
						</button>
					{/each}
				</div>
				<span class="medicine-hint">{MEDICINE_TYPE_INFO[itemType].description}</span>
			</div>

			<div class="medicine-field">
				<label class="medicine-label" for="med-purpose">Purpose (Optional)</label>
				<input
					id="med-purpose"
					type="text"
					class="medicine-input"
					placeholder="e.g., Headache & fever, Minor cuts"
					bind:value={purpose}
				/>
			</div>

			<div class="medicine-field-row">
				<div class="medicine-field">
					<label class="medicine-label" for="med-qty">Quantity</label>
					<input
						id="med-qty"
						type="number"
						step="any"
						min="0"
						class="medicine-input"
						bind:value={quantity}
						required
					/>
				</div>

				<div class="medicine-field">
					<label class="medicine-label" for="med-unit">Unit</label>
					<input
						id="med-unit"
						type="text"
						class="medicine-input"
						placeholder="tabs, ml, pcs..."
						value={unit}
						oninput={(e) => {
							unit = (e.currentTarget as HTMLInputElement).value;
							unitManuallyEdited = true;
						}}
						required
					/>
				</div>
			</div>

			<div class="medicine-field">
				<div class="medicine-chip-group" role="radiogroup" aria-label="Quantity unit">
					{#each MEDICINE_UNIT_PRESETS as preset (preset)}
						<button
							type="button"
							role="radio"
							aria-checked={unit === preset}
							class="medicine-chip"
							class:active={unit === preset}
							onclick={() => {
								unit = preset;
								unitManuallyEdited = true;
							}}
						>
							{preset}
						</button>
					{/each}
				</div>
			</div>

			<div class="medicine-field">
				<label class="medicine-label" for="med-expiry">Expiry Date (Optional)</label>
				<div class="medicine-expiry-input-wrap">
					<input
						id="med-expiry"
						type="text"
						inputmode="numeric"
						maxlength="10"
						class="medicine-input medicine-expiry-input"
						placeholder="YYYY-MM or YYYY-MM-DD"
						value={expiryDate}
						oninput={(e) => {
							const input = e.currentTarget as HTMLInputElement;
							const formatted = formatIsoDateInput(input.value, expiryDate);
							expiryDate = formatted;
							input.value = formatted;
						}}
					/>
					<div class="medicine-expiry-picker">
						<DatePicker bind:value={expiryDate} label="Expiry Date" iconOnly />
					</div>
				</div>
			</div>

			<div class="medicine-meta-box">
				<div class="medicine-meta-row">
					<span>Indicator</span>
					<span class="medicine-status-badge medicine-status-{previewStatus}">
						<span class="medicine-status-dot"></span>
						<span>{statusLabel(previewStatus)}</span>
					</span>
				</div>
				{#if item}
					<div class="medicine-meta-row">
						<span>Added</span>
						<span>{formatShortDate(item.created_at)}</span>
					</div>
					<div class="medicine-meta-row">
						<span>Updated</span>
						<span>{formatShortDate(item.updated_at)}</span>
					</div>
				{/if}
			</div>
		</form>

		<div class="medicine-drawer-footer">
			{#if isEdit}
				<button
					type="button"
					class="medicine-btn-danger"
					disabled={deleting || saving}
					onclick={handleDelete}
				>
					{deleting ? 'Deleting...' : confirmDelete ? 'Confirm Delete' : 'Delete'}
				</button>
			{/if}

			<div class="medicine-drawer-footer-right">
				<button
					type="button"
					class="medicine-btn-secondary"
					onclick={onClose}
					disabled={saving || deleting}
				>
					Cancel
				</button>
				<button
					type="submit"
					form="medicine-drawer-form"
					class="medicine-btn-primary"
					disabled={saving || deleting}
				>
					{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Medicine'}
				</button>
			</div>
		</div>
	</div>
</div>
