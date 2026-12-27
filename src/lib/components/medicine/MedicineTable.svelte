<script lang="ts">
	import DatePicker from '$lib/components/DatePicker.svelte';
	import {
		MEDICINE_ITEM_TYPES,
		MEDICINE_TYPE_INFO,
		computePendingDeduction,
		formatDosePattern,
		formatIsoDateInput,
		getMedicineStatus,
		getRemainingExpiryInfo,
		getSupplyInfo,
		normalizeExpiryDate,
		type MedicineItem,
		type MedicineItemType,
		type MedicineStatus,
		type UpdateMedicineItemPayload
	} from '$lib/types/medicine';

	type EditableField = 'name' | 'type' | 'purpose' | 'quantity' | 'unit' | 'expiry_date';

	interface Props {
		items: MedicineItem[];
		onSaveCell: (id: string, payload: UpdateMedicineItemPayload) => Promise<void>;
		onConfirmDeduct: (id: string, amount: number) => Promise<void>;
		onSkipDeduct: (id: string) => Promise<void>;
		onOpenDetails: (item: MedicineItem) => void;
		onDuplicate: (item: MedicineItem) => void;
		onDelete: (id: string) => Promise<void>;
		onError: (msg: string) => void;
	}

	let {
		items,
		onSaveCell,
		onConfirmDeduct,
		onSkipDeduct,
		onOpenDetails,
		onDuplicate,
		onDelete,
		onError
	}: Props = $props();

	let editing = $state<{ id: string; field: EditableField } | null>(null);
	let draftValue = $state('');
	let savingId = $state<string | null>(null);
	let confirmDeleteId = $state<string | null>(null);
	let copiedId = $state<string | null>(null);
	let copyTimer: ReturnType<typeof setTimeout> | null = null;

	function focusNode(node: HTMLElement) {
		node.focus();
		if (node instanceof HTMLInputElement && node.type !== 'date') {
			node.select();
		}
	}

	function handleExpiryFocusOut(e: FocusEvent, item: MedicineItem) {
		const container = e.currentTarget as HTMLElement;
		const next = e.relatedTarget as Node | null;
		if (next && container.contains(next)) return;
		requestAnimationFrame(() => {
			if (!container.contains(document.activeElement)) {
				commitEdit(item, 'expiry_date');
			}
		});
	}

	function statusLabel(status: MedicineStatus): string {
		if (status === 'expired') return 'Expired';
		if (status === 'expiring_soon') return 'Soon';
		if (status === 'out') return 'Out';
		return 'OK';
	}

	function startEdit(item: MedicineItem, field: EditableField) {
		editing = { id: item.id, field };
		if (field === 'name') draftValue = item.name;
		else if (field === 'type') draftValue = item.type;
		else if (field === 'purpose') draftValue = item.purpose ?? '';
		else if (field === 'quantity') draftValue = String(item.quantity);
		else if (field === 'unit') draftValue = item.unit;
		else draftValue = item.expiry_date ?? '';
	}

	function cancelEdit() {
		editing = null;
		draftValue = '';
	}

	async function commitEdit(item: MedicineItem, field: EditableField) {
		if (!editing || editing.id !== item.id || editing.field !== field) return;
		const raw = draftValue;
		cancelEdit();

		let payload: UpdateMedicineItemPayload | null = null;

		if (field === 'name') {
			const trimmed = raw.trim();
			if (!trimmed || trimmed === item.name) return;
			payload = { name: trimmed };
		} else if (field === 'type') {
			const nextType = raw as MedicineItemType;
			if (nextType === item.type) return;
			payload = { type: nextType };
		} else if (field === 'purpose') {
			const nextPurpose = raw.trim() || null;
			if (nextPurpose === item.purpose) return;
			payload = { purpose: nextPurpose };
		} else if (field === 'unit') {
			const trimmed = raw.trim();
			if (!trimmed || trimmed === item.unit) return;
			payload = { unit: trimmed };
		} else if (field === 'quantity') {
			const num = Number(raw);
			if (!Number.isFinite(num) || num < 0) {
				onError('Quantity must be 0 or greater.');
				return;
			}
			const rounded = Math.round(num * 100) / 100;
			if (rounded === item.quantity) return;
			payload = { quantity: rounded };
		} else if (field === 'expiry_date') {
			const trimmed = raw.trim();
			let nextExpiry: string | null = null;
			if (trimmed) {
				nextExpiry = normalizeExpiryDate(trimmed);
				if (!nextExpiry) {
					onError('Expiry date must be YYYY-MM or YYYY-MM-DD.');
					return;
				}
			}
			if (nextExpiry === item.expiry_date) return;
			payload = { expiry_date: nextExpiry };
		}

		if (!payload) return;

		savingId = item.id;
		try {
			await onSaveCell(item.id, payload);
		} catch (err) {
			onError(err instanceof Error ? err.message : 'Failed to update medicine item');
		} finally {
			savingId = null;
		}
	}

	async function stepQuantity(item: MedicineItem, delta: number) {
		const nextQty = Math.max(0, Math.round((item.quantity + delta) * 100) / 100);
		if (nextQty === item.quantity) return;
		savingId = item.id;
		try {
			await onSaveCell(item.id, { quantity: nextQty });
		} catch (err) {
			onError(err instanceof Error ? err.message : 'Failed to update quantity');
		} finally {
			savingId = null;
		}
	}

	async function handleConfirmDeduct(item: MedicineItem, amount: number) {
		savingId = item.id;
		try {
			await onConfirmDeduct(item.id, amount);
		} catch (err) {
			onError(err instanceof Error ? err.message : 'Failed to confirm deduction');
		} finally {
			savingId = null;
		}
	}

	async function handleSkipDeduct(item: MedicineItem) {
		savingId = item.id;
		try {
			await onSkipDeduct(item.id);
		} catch (err) {
			onError(err instanceof Error ? err.message : 'Failed to skip pending deduction');
		} finally {
			savingId = null;
		}
	}

	async function copyName(item: MedicineItem) {
		try {
			await navigator.clipboard.writeText(item.name);
			copiedId = item.id;
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				if (copiedId === item.id) copiedId = null;
			}, 1500);
		} catch {
			onError('Failed to copy medicine name.');
		}
	}

	async function handleDeleteClick(id: string) {
		if (confirmDeleteId !== id) {
			confirmDeleteId = id;
			return;
		}
		confirmDeleteId = null;
		savingId = id;
		try {
			await onDelete(id);
		} catch (err) {
			onError(err instanceof Error ? err.message : 'Failed to delete item');
		} finally {
			savingId = null;
		}
	}

	function handleInputKeydown(e: KeyboardEvent, item: MedicineItem, field: EditableField) {
		if (e.key === 'Enter') {
			e.preventDefault();
			commitEdit(item, field);
		} else if (e.key === 'Escape') {
			e.preventDefault();
			cancelEdit();
		}
	}
</script>

<div class="medicine-table-wrap">
	<table class="medicine-table">
		<thead>
			<tr>
				<th>Status</th>
				<th>Name</th>
				<th>Type</th>
				<th>Purpose</th>
				<th>Schedule</th>
				<th>Qty</th>
				<th>Unit</th>
				<th>Expiry Date</th>
				<th>Remaining</th>
				<th>Actions</th>
			</tr>
		</thead>
		<tbody>
			{#each items as item (item.id)}
				{@const status = getMedicineStatus(item.expiry_date, item.quantity)}
				{@const remaining = getRemainingExpiryInfo(item.expiry_date)}
				{@const pending = computePendingDeduction(item)}
				{@const supply = getSupplyInfo(item)}
				{@const isBusy = savingId === item.id}
				<tr>
					<td>
						<span class="medicine-status-badge medicine-status-{status}">
							<span class="medicine-status-dot"></span>
							<span>{statusLabel(status)}</span>
						</span>
					</td>

					<td>
						{#if editing?.id === item.id && editing.field === 'name'}
							<input
								use:focusNode
								type="text"
								class="medicine-cell-input"
								bind:value={draftValue}
								onblur={() => commitEdit(item, 'name')}
								onkeydown={(e) => handleInputKeydown(e, item, 'name')}
							/>
						{:else}
							<div class="medicine-name-cell">
								<button
									type="button"
									class="medicine-copy-btn"
									class:copied={copiedId === item.id}
									aria-label={copiedId === item.id ? `Copied ${item.name}` : `Copy ${item.name}`}
									title={copiedId === item.id ? 'Copied!' : 'Copy name'}
									onclick={() => copyName(item)}
								>
									{#if copiedId === item.id}
										<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<polyline points="20 6 9 17 4 12" />
										</svg>
									{:else}
										<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
											<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
										</svg>
									{/if}
								</button>
								<button
									type="button"
									class="medicine-cell-btn"
									onclick={() => startEdit(item, 'name')}
								>
									{item.name}
								</button>
							</div>
						{/if}
					</td>

					<td>
						{#if editing?.id === item.id && editing.field === 'type'}
							<select
								use:focusNode
								class="medicine-cell-input"
								bind:value={draftValue}
								onchange={() => commitEdit(item, 'type')}
								onblur={() => commitEdit(item, 'type')}
								onkeydown={(e) => e.key === 'Escape' && cancelEdit()}
							>
								{#each MEDICINE_ITEM_TYPES as t (t)}
									<option value={t}>{MEDICINE_TYPE_INFO[t].label}</option>
								{/each}
							</select>
						{:else}
							<button
								type="button"
								class="medicine-cell-btn"
								onclick={() => startEdit(item, 'type')}
							>
								<span class="medicine-type-pill">{MEDICINE_TYPE_INFO[item.type].label}</span>
							</button>
						{/if}
					</td>

					<td>
						{#if editing?.id === item.id && editing.field === 'purpose'}
							<input
								use:focusNode
								type="text"
								class="medicine-cell-input"
								placeholder="Optional purpose"
								bind:value={draftValue}
								onblur={() => commitEdit(item, 'purpose')}
								onkeydown={(e) => handleInputKeydown(e, item, 'purpose')}
							/>
						{:else}
							<button
								type="button"
								class="medicine-cell-btn"
								class:medicine-cell-muted={!item.purpose}
								onclick={() => startEdit(item, 'purpose')}
							>
								{item.purpose || '—'}
							</button>
						{/if}
					</td>

					<td>
						<div class="medicine-schedule-cell">
							{#if item.intake_mode === 'scheduled'}
								<div class="medicine-schedule-top">
									<span class="medicine-dose-pill" title="Morning - Evening - Night">
										{formatDosePattern(item)}
									</span>
									{#if supply}
										{#if supply.courseCompleted}
											<span class="medicine-supply-badge">Course done</span>
										{:else}
											<span
												class="medicine-supply-badge"
												class:low={supply.isLowStock}
												title="{supply.dailyDose} {item.unit}/day"
											>
												{supply.daysLeft}d left
											</span>
										{/if}
									{/if}
								</div>
								{#if item.instructions}
									<span class="medicine-schedule-note">{item.instructions}</span>
								{/if}
							{:else}
								<span class="medicine-cell-muted">As needed</span>
							{/if}
						</div>
					</td>

					<td>
						{#if editing?.id === item.id && editing.field === 'quantity'}
							<input
								use:focusNode
								type="number"
								step="any"
								min="0"
								class="medicine-cell-input"
								style="max-width: 80px;"
								bind:value={draftValue}
								onblur={() => commitEdit(item, 'quantity')}
								onkeydown={(e) => handleInputKeydown(e, item, 'quantity')}
							/>
						{:else}
							<div class="medicine-qty-stack">
								<div class="medicine-qty-cell">
									<button
										type="button"
										class="medicine-stepper-btn"
										disabled={isBusy || item.quantity <= 0}
										aria-label="Decrease quantity"
										onclick={() => stepQuantity(item, -1)}
									>
										−
									</button>
									<button
										type="button"
										class="medicine-cell-btn"
										style="width: auto; min-width: 34px; justify-content: center;"
										onclick={() => startEdit(item, 'quantity')}
									>
										{item.quantity}
									</button>
									<button
										type="button"
										class="medicine-stepper-btn"
										disabled={isBusy}
										aria-label="Increase quantity"
										onclick={() => stepQuantity(item, 1)}
									>
										+
									</button>
								</div>
								{#if pending.pendingAmount > 0}
									<div class="medicine-deduct-bar">
										<button
											type="button"
											class="medicine-deduct-btn"
											disabled={isBusy}
											title="Confirm deducting {pending.pendingAmount} {item.unit} ({pending.dueSlots} scheduled slot{pending.dueSlots === 1 ? '' : 's'})"
											onclick={() => handleConfirmDeduct(item, pending.pendingAmount)}
										>
											Confirm −{pending.pendingAmount}
										</button>
										<button
											type="button"
											class="medicine-skip-btn"
											disabled={isBusy}
											aria-label="Skip pending deduction for {item.name}"
											title="Skip / mark caught up without deducting"
											onclick={() => handleSkipDeduct(item)}
										>
											×
										</button>
									</div>
								{/if}
							</div>
						{/if}
					</td>

					<td>
						{#if editing?.id === item.id && editing.field === 'unit'}
							<input
								use:focusNode
								type="text"
								class="medicine-cell-input"
								style="max-width: 84px;"
								bind:value={draftValue}
								onblur={() => commitEdit(item, 'unit')}
								onkeydown={(e) => handleInputKeydown(e, item, 'unit')}
							/>
						{:else}
							<button
								type="button"
								class="medicine-cell-btn"
								onclick={() => startEdit(item, 'unit')}
							>
								{item.unit}
							</button>
						{/if}
					</td>

					<td>
						{#if editing?.id === item.id && editing.field === 'expiry_date'}
							<div
								class="medicine-expiry-cell-edit"
								onfocusout={(e) => handleExpiryFocusOut(e, item)}
							>
								<input
									use:focusNode
									type="text"
									inputmode="numeric"
									maxlength="10"
									class="medicine-cell-input medicine-expiry-cell-input"
									placeholder="YYYY-MM(-DD)"
									value={draftValue}
									oninput={(e) => {
										const input = e.currentTarget as HTMLInputElement;
										const formatted = formatIsoDateInput(input.value, draftValue);
										draftValue = formatted;
										input.value = formatted;
									}}
									onkeydown={(e) => handleInputKeydown(e, item, 'expiry_date')}
								/>
								<div class="medicine-expiry-picker">
									<DatePicker
										bind:value={draftValue}
										label="Expiry Date"
										iconOnly
										onchange={(val) => {
											draftValue = val;
											commitEdit(item, 'expiry_date');
										}}
									/>
								</div>
							</div>
						{:else}
							<button
								type="button"
								class="medicine-cell-btn"
								class:medicine-cell-muted={!item.expiry_date}
								class:medicine-expiry-warn={status === 'expiring_soon'}
								class:medicine-expiry-expired={status === 'expired'}
								onclick={() => startEdit(item, 'expiry_date')}
							>
								{item.expiry_date || 'No expiry'}
							</button>
						{/if}
					</td>

					<td>
						<span class="medicine-remaining medicine-remaining-{remaining.tone}">
							{remaining.label}
						</span>
					</td>

					<td>
						<div class="medicine-row-actions">
							<button
								type="button"
								class="medicine-icon-btn duplicate"
								disabled={isBusy}
								aria-label="Duplicate {item.name}"
								title="Duplicate"
								onclick={() => onDuplicate(item)}
							>
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
									<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
								</svg>
							</button>
							<button
								type="button"
								class="medicine-icon-btn edit"
								disabled={isBusy}
								aria-label="Edit {item.name}"
								title="Edit"
								onclick={() => onOpenDetails(item)}
							>
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<path d="M12 20h9" />
									<path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
								</svg>
							</button>
							<button
								type="button"
								class="medicine-icon-btn danger"
								class:confirming={confirmDeleteId === item.id}
								disabled={isBusy}
								aria-label={confirmDeleteId === item.id ? `Confirm delete ${item.name}` : `Delete ${item.name}`}
								title={confirmDeleteId === item.id ? 'Click again to confirm delete' : 'Delete'}
								onblur={() => {
									if (confirmDeleteId === item.id) confirmDeleteId = null;
								}}
								onclick={() => handleDeleteClick(item.id)}
							>
								{#if confirmDeleteId === item.id}
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<polyline points="20 6 9 17 4 12" />
									</svg>
								{:else}
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<path d="M3 6h18" />
										<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
										<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
									</svg>
								{/if}
							</button>
						</div>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
