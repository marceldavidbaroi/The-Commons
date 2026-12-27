<script lang="ts">
	import {
		MEDICINE_ITEM_TYPES,
		MEDICINE_TYPE_INFO,
		getMedicineStatus,
		type MedicineItem,
		type MedicineItemType,
		type MedicineStatus,
		type UpdateMedicineItemPayload
	} from '$lib/types/medicine';

	type EditableField = 'name' | 'type' | 'purpose' | 'quantity' | 'unit' | 'expiry_date';

	interface Props {
		items: MedicineItem[];
		onSaveCell: (id: string, payload: UpdateMedicineItemPayload) => Promise<void>;
		onOpenDetails: (item: MedicineItem) => void;
		onDelete: (id: string) => Promise<void>;
		onError: (msg: string) => void;
	}

	let { items, onSaveCell, onOpenDetails, onDelete, onError }: Props = $props();

	let editing = $state<{ id: string; field: EditableField } | null>(null);
	let draftValue = $state('');
	let savingId = $state<string | null>(null);
	let confirmDeleteId = $state<string | null>(null);

	function focusNode(node: HTMLElement) {
		node.focus();
		if (node instanceof HTMLInputElement && node.type !== 'date') {
			node.select();
		}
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
			const nextExpiry = raw.trim() || null;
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
				<th>Qty</th>
				<th>Unit</th>
				<th>Expiry Date</th>
				<th>Actions</th>
			</tr>
		</thead>
		<tbody>
			{#each items as item (item.id)}
				{@const status = getMedicineStatus(item.expiry_date, item.quantity)}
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
							<button
								type="button"
								class="medicine-cell-btn"
								onclick={() => startEdit(item, 'name')}
							>
								{item.name}
							</button>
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
							<input
								use:focusNode
								type="date"
								class="medicine-cell-input"
								bind:value={draftValue}
								onblur={() => commitEdit(item, 'expiry_date')}
								onkeydown={(e) => handleInputKeydown(e, item, 'expiry_date')}
							/>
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
						<div class="medicine-row-actions">
							<button
								type="button"
								class="medicine-icon-btn"
								disabled={isBusy}
								onclick={() => onOpenDetails(item)}
							>
								Edit
							</button>
							<button
								type="button"
								class="medicine-icon-btn danger"
								disabled={isBusy}
								onblur={() => {
									if (confirmDeleteId === item.id) confirmDeleteId = null;
								}}
								onclick={() => handleDeleteClick(item.id)}
							>
								{confirmDeleteId === item.id ? 'Confirm?' : 'Delete'}
							</button>
						</div>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
