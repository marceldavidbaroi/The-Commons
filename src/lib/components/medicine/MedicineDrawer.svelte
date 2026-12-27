<script lang="ts">
	import DatePicker from '$lib/components/DatePicker.svelte';
	import {
		MEDICINE_ITEM_TYPES,
		MEDICINE_TYPE_INFO,
		MEDICINE_UNIT_PRESETS,
		formatIsoDateInput,
		getMedicineStatus,
		isValidIsoDate,
		normalizeExpiryDate,
		type CreateMedicineItemPayload,
		type MedicineIntakeMode,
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
	let intakeMode = $state<MedicineIntakeMode>(
		init?.intake_mode ?? draft?.intake_mode ?? 'as_needed'
	);
	let morningDose = $state(
		init ? String(init.morning_dose) : draft?.morning_dose !== undefined ? String(draft.morning_dose) : '0'
	);
	let eveningDose = $state(
		init ? String(init.evening_dose) : draft?.evening_dose !== undefined ? String(draft.evening_dose) : '0'
	);
	let nightDose = $state(
		init ? String(init.night_dose) : draft?.night_dose !== undefined ? String(draft.night_dose) : '0'
	);
	let instructions = $state(init?.instructions ?? draft?.instructions ?? '');
	let courseStartDate = $state(init?.course_start_date ?? draft?.course_start_date ?? '');
	let courseEndDate = $state(init?.course_end_date ?? draft?.course_end_date ?? '');

	let saving = $state(false);
	let deleting = $state(false);
	let confirmDelete = $state(false);
	let errorMsg = $state<string | null>(null);

	const dailyDosePreview = $derived.by(() => {
		const m = Number(morningDose) || 0;
		const e = Number(eveningDose) || 0;
		const n = Number(nightDose) || 0;
		return Math.round((m + e + n) * 100) / 100;
	});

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

		let mDose = 0;
		let eDose = 0;
		let nDose = 0;
		let nextInstructions: string | null = null;
		let nextCourseStart: string | null = null;
		let nextCourseEnd: string | null = null;

		if (intakeMode === 'scheduled') {
			mDose = Number(morningDose);
			eDose = Number(eveningDose);
			nDose = Number(nightDose);
			if (
				!Number.isFinite(mDose) ||
				mDose < 0 ||
				!Number.isFinite(eDose) ||
				eDose < 0 ||
				!Number.isFinite(nDose) ||
				nDose < 0
			) {
				errorMsg = 'Slot doses must be 0 or greater.';
				return;
			}
			mDose = Math.round(mDose * 100) / 100;
			eDose = Math.round(eDose * 100) / 100;
			nDose = Math.round(nDose * 100) / 100;
			if (mDose + eDose + nDose <= 0) {
				errorMsg = 'Enter at least one Morning, Evening, or Night dose.';
				return;
			}

			nextInstructions = instructions.trim() || null;

			const trimmedStart = courseStartDate.trim();
			if (trimmedStart) {
				if (!isValidIsoDate(trimmedStart)) {
					errorMsg = 'Course start date must be YYYY-MM-DD.';
					return;
				}
				nextCourseStart = trimmedStart;
			}

			const trimmedEnd = courseEndDate.trim();
			if (trimmedEnd) {
				if (!isValidIsoDate(trimmedEnd)) {
					errorMsg = 'Course end date must be YYYY-MM-DD.';
					return;
				}
				nextCourseEnd = trimmedEnd;
			}

			if (nextCourseStart && nextCourseEnd && nextCourseEnd < nextCourseStart) {
				errorMsg = 'Course end date cannot be before start date.';
				return;
			}
		}

		saving = true;
		try {
			if (item) {
				const switchedToScheduled =
					intakeMode === 'scheduled' && item.intake_mode !== 'scheduled' && !item.last_deducted_at;
				await onUpdate(item.id, {
					name: trimmedName,
					type: itemType,
					purpose: nextPurpose,
					quantity: roundedQty,
					unit: trimmedUnit,
					expiry_date: nextExpiry,
					intake_mode: intakeMode,
					morning_dose: mDose,
					evening_dose: eDose,
					night_dose: nDose,
					instructions: nextInstructions,
					course_start_date: nextCourseStart,
					course_end_date: nextCourseEnd,
					...(switchedToScheduled ? { last_deducted_at: new Date().toISOString() } : {})
				});
			} else {
				await onCreate({
					name: trimmedName,
					type: itemType,
					purpose: nextPurpose,
					quantity: roundedQty,
					unit: trimmedUnit,
					expiry_date: nextExpiry,
					intake_mode: intakeMode,
					morning_dose: mDose,
					evening_dose: eDose,
					night_dose: nDose,
					instructions: nextInstructions,
					course_start_date: nextCourseStart,
					course_end_date: nextCourseEnd,
					last_deducted_at: intakeMode === 'scheduled' ? new Date().toISOString() : null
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

			<div class="medicine-field">
				<span class="medicine-label">Intake Schedule</span>
				<div class="medicine-chip-group" role="radiogroup" aria-label="Intake mode">
					<button
						type="button"
						role="radio"
						aria-checked={intakeMode === 'as_needed'}
						class="medicine-chip"
						class:active={intakeMode === 'as_needed'}
						onclick={() => (intakeMode = 'as_needed')}
					>
						As needed
					</button>
					<button
						type="button"
						role="radio"
						aria-checked={intakeMode === 'scheduled'}
						class="medicine-chip"
						class:active={intakeMode === 'scheduled'}
						onclick={() => (intakeMode = 'scheduled')}
					>
						Scheduled (Prescription / Regular)
					</button>
				</div>
			</div>

			{#if intakeMode === 'scheduled'}
				<div class="medicine-field">
					<span class="medicine-label">Dose per Interval ({unit || 'units'})</span>
					<div class="medicine-dose-grid">
						<div class="medicine-dose-slot">
							<label class="medicine-hint" for="med-dose-morning">Morning (08:00)</label>
							<input
								id="med-dose-morning"
								type="number"
								step="any"
								min="0"
								class="medicine-input"
								bind:value={morningDose}
							/>
						</div>
						<div class="medicine-dose-slot">
							<label class="medicine-hint" for="med-dose-evening">Evening (17:00)</label>
							<input
								id="med-dose-evening"
								type="number"
								step="any"
								min="0"
								class="medicine-input"
								bind:value={eveningDose}
							/>
						</div>
						<div class="medicine-dose-slot">
							<label class="medicine-hint" for="med-dose-night">Night (21:00)</label>
							<input
								id="med-dose-night"
								type="number"
								step="any"
								min="0"
								class="medicine-input"
								bind:value={nightDose}
							/>
						</div>
					</div>
					<span class="medicine-hint">
						Daily total: {dailyDosePreview} {unit || 'units'}/day · Pending doses prompt for confirmation.
					</span>
				</div>

				<div class="medicine-field">
					<label class="medicine-label" for="med-instructions">Prescription / Doctor Notes (Optional)</label>
					<input
						id="med-instructions"
						type="text"
						class="medicine-input"
						placeholder="e.g., After food, 7-day course"
						bind:value={instructions}
					/>
				</div>

				<div class="medicine-field-row">
					<div class="medicine-field">
						<label class="medicine-label" for="med-course-start">Course Start (Optional)</label>
						<div class="medicine-expiry-input-wrap">
							<input
								id="med-course-start"
								type="text"
								inputmode="numeric"
								maxlength="10"
								class="medicine-input medicine-expiry-input"
								placeholder="YYYY-MM-DD"
								value={courseStartDate}
								oninput={(e) => {
									const input = e.currentTarget as HTMLInputElement;
									const formatted = formatIsoDateInput(input.value, courseStartDate);
									courseStartDate = formatted;
									input.value = formatted;
								}}
							/>
							<div class="medicine-expiry-picker">
								<DatePicker bind:value={courseStartDate} label="Course Start" iconOnly />
							</div>
						</div>
					</div>

					<div class="medicine-field">
						<label class="medicine-label" for="med-course-end">Course End (Optional)</label>
						<div class="medicine-expiry-input-wrap">
							<input
								id="med-course-end"
								type="text"
								inputmode="numeric"
								maxlength="10"
								class="medicine-input medicine-expiry-input"
								placeholder="YYYY-MM-DD"
								value={courseEndDate}
								oninput={(e) => {
									const input = e.currentTarget as HTMLInputElement;
									const formatted = formatIsoDateInput(input.value, courseEndDate);
									courseEndDate = formatted;
									input.value = formatted;
								}}
							/>
							<div class="medicine-expiry-picker">
								<DatePicker bind:value={courseEndDate} label="Course End" iconOnly />
							</div>
						</div>
					</div>
				</div>
			{/if}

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
