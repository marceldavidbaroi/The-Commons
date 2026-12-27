<script lang="ts">
	import { tick } from 'svelte';
	import {
		PANTRY_ITEM_TYPES,
		PANTRY_TYPE_INFO,
		PANTRY_UNIT_PRESETS,
		formatPantryDate,
		getPantryStatus,
		getPantryUpdatedAge,
		type PantryItem,
		type PantryItemType,
		type PantryStatus,
		type UpdatePantryItemPayload
	} from '$lib/types/pantry';

	type EditableField = 'description' | 'type' | 'quantity' | 'unit' | 'baseline' | 'expiry_date';

	interface Props {
		items: PantryItem[];
		onSaveCell: (id: string, payload: UpdatePantryItemPayload) => Promise<void>;
		onOpenDetails: (item: PantryItem) => void;
		onDelete: (id: string) => Promise<void>;
		onError: (msg: string | null) => void;
	}

	let { items, onSaveCell, onOpenDetails, onDelete, onError }: Props = $props();

	let editingKey = $state<string | null>(null);
	let editValue = $state('');
	let savingKey = $state<string | null>(null);
	let confirmDeleteId = $state<string | null>(null);
	let deletingId = $state<string | null>(null);
	let inputEl = $state<HTMLInputElement | HTMLSelectElement | null>(null);

	function cellKey(id: string, field: EditableField): string {
		return `${id}:${field}`;
	}

	function statusLabel(status: PantryStatus): string {
		if (status === 'stocked') return 'Stocked';
		if (status === 'low') return 'Low';
		return 'Out';
	}

	function formatQty(val: number): string {
		return Number.isInteger(val) ? String(val) : String(val);
	}

	async function startEdit(item: PantryItem, field: EditableField) {
		onError(null);
		confirmDeleteId = null;
		editingKey = cellKey(item.id, field);
		if (field === 'description') editValue = item.description;
		else if (field === 'type') editValue = item.type;
		else if (field === 'quantity') editValue = String(item.quantity);
		else if (field === 'unit') editValue = item.unit;
		else if (field === 'baseline') editValue = String(item.baseline);
		else editValue = item.expiry_date ?? '';

		await tick();
		inputEl?.focus();
		if (
			field !== 'expiry_date' &&
			field !== 'type' &&
			field !== 'unit' &&
			inputEl instanceof HTMLInputElement
		) {
			inputEl.select();
		}
	}

	function cancelEdit() {
		editingKey = null;
		editValue = '';
	}

	async function commitEdit(item: PantryItem, field: EditableField) {
		const key = cellKey(item.id, field);
		if (editingKey !== key || savingKey === key) return;

		let payload: UpdatePantryItemPayload | null = null;

		if (field === 'description') {
			const trimmed = editValue.trim();
			if (!trimmed) {
				onError('Description cannot be empty.');
				cancelEdit();
				return;
			}
			if (trimmed !== item.description) {
				payload = { description: trimmed };
			}
		} else if (field === 'type') {
			const nextType = editValue as PantryItemType;
			if (nextType !== item.type) {
				payload = { type: nextType };
			}
		} else if (field === 'unit') {
			const trimmed = editValue.trim();
			if (!trimmed) {
				onError('Unit cannot be empty.');
				cancelEdit();
				return;
			}
			if (trimmed !== item.unit) {
				payload = { unit: trimmed };
			}
		} else if (field === 'quantity' || field === 'baseline') {
			const num = Number(editValue);
			if (!Number.isFinite(num) || num < 0) {
				onError(`${field === 'quantity' ? 'Quantity' : 'Baseline'} must be 0 or greater.`);
				cancelEdit();
				return;
			}
			const rounded = Math.round(num * 100) / 100;
			if (rounded !== item[field]) {
				payload = { [field]: rounded };
			}
		} else if (field === 'expiry_date') {
			const nextDate = editValue.trim() || null;
			if (nextDate !== item.expiry_date) {
				payload = { expiry_date: nextDate };
			}
		}

		editingKey = null;
		if (!payload) return;

		savingKey = key;
		try {
			await onSaveCell(item.id, payload);
		} catch (err) {
			onError(err instanceof Error ? err.message : 'Failed to update item');
		} finally {
			savingKey = null;
		}
	}

	function handleCellKeydown(e: KeyboardEvent, item: PantryItem, field: EditableField) {
		if (e.key === 'Enter') {
			e.preventDefault();
			commitEdit(item, field);
		} else if (e.key === 'Escape') {
			e.preventDefault();
			cancelEdit();
		}
	}

	async function handleDelete(id: string) {
		if (confirmDeleteId !== id) {
			confirmDeleteId = id;
			return;
		}
		deletingId = id;
		onError(null);
		try {
			await onDelete(id);
			confirmDeleteId = null;
		} catch (err) {
			onError(err instanceof Error ? err.message : 'Failed to delete item');
		} finally {
			deletingId = null;
		}
	}
</script>

<div class="pantry-table-wrap">
	<table class="pantry-table">
		<thead>
			<tr>
				<th>Status</th>
				<th>Description</th>
				<th class="pantry-col-type">Type</th>
				<th class="pantry-col-num">Quantity</th>
				<th class="pantry-col-unit">Unit</th>
				<th class="pantry-col-num">Baseline</th>
				<th class="pantry-col-expiry">Expiry Date</th>
				<th class="pantry-col-updated">Updated</th>
				<th class="pantry-col-actions"></th>
			</tr>
		</thead>
		<tbody>
			{#each items as item (item.id)}
				{@const status = getPantryStatus(item.quantity, item.baseline)}
				<tr>
					<td class="pantry-status-cell">
						<span class="pantry-status-badge status-{status}">
							<span class="pantry-status-dot"></span>
							{statusLabel(status)}
						</span>
					</td>

					<td>
						{#if editingKey === cellKey(item.id, 'description')}
							<input
								bind:this={inputEl}
								type="text"
								class="pantry-cell-input"
								bind:value={editValue}
								onblur={() => commitEdit(item, 'description')}
								onkeydown={(e) => handleCellKeydown(e, item, 'description')}
							/>
						{:else}
							<button
								type="button"
								class="pantry-cell-btn"
								onclick={() => startEdit(item, 'description')}
							>
								{item.description}
							</button>
						{/if}
					</td>

					<td class="pantry-col-type">
						{#if editingKey === cellKey(item.id, 'type')}
							<select
								bind:this={inputEl}
								class="pantry-cell-input"
								bind:value={editValue}
								onchange={() => commitEdit(item, 'type')}
								onblur={() => commitEdit(item, 'type')}
								onkeydown={(e) => handleCellKeydown(e, item, 'type')}
							>
								{#each PANTRY_ITEM_TYPES as t (t)}
									<option value={t}>{PANTRY_TYPE_INFO[t].label}</option>
								{/each}
							</select>
						{:else}
							<button
								type="button"
								class="pantry-cell-btn"
								title={PANTRY_TYPE_INFO[item.type].description}
								onclick={() => startEdit(item, 'type')}
							>
								<span class="pantry-type-pill">{PANTRY_TYPE_INFO[item.type].label}</span>
							</button>
						{/if}
					</td>

					<td class="pantry-col-num">
						{#if editingKey === cellKey(item.id, 'quantity')}
							<input
								bind:this={inputEl}
								type="number"
								step="any"
								min="0"
								class="pantry-cell-input is-numeric"
								bind:value={editValue}
								onblur={() => commitEdit(item, 'quantity')}
								onkeydown={(e) => handleCellKeydown(e, item, 'quantity')}
							/>
						{:else}
							<button
								type="button"
								class="pantry-cell-btn is-numeric"
								onclick={() => startEdit(item, 'quantity')}
							>
								{formatQty(item.quantity)}
							</button>
						{/if}
					</td>

					<td class="pantry-col-unit">
						{#if editingKey === cellKey(item.id, 'unit')}
							<select
								bind:this={inputEl}
								class="pantry-cell-input pantry-select-plain"
								bind:value={editValue}
								onchange={() => commitEdit(item, 'unit')}
								onblur={() => commitEdit(item, 'unit')}
								onkeydown={(e) => handleCellKeydown(e, item, 'unit')}
							>
								{#if !PANTRY_UNIT_PRESETS.includes(item.unit as (typeof PANTRY_UNIT_PRESETS)[number])}
									<option value={item.unit}>{item.unit}</option>
								{/if}
								{#each PANTRY_UNIT_PRESETS as preset (preset)}
									<option value={preset}>{preset}</option>
								{/each}
							</select>
						{:else}
							<button
								type="button"
								class="pantry-cell-btn"
								onclick={() => startEdit(item, 'unit')}
							>
								{item.unit}
							</button>
						{/if}
					</td>

					<td class="pantry-col-num">
						{#if editingKey === cellKey(item.id, 'baseline')}
							<input
								bind:this={inputEl}
								type="number"
								step="any"
								min="0"
								class="pantry-cell-input is-numeric"
								bind:value={editValue}
								onblur={() => commitEdit(item, 'baseline')}
								onkeydown={(e) => handleCellKeydown(e, item, 'baseline')}
							/>
						{:else}
							<button
								type="button"
								class="pantry-cell-btn is-numeric"
								onclick={() => startEdit(item, 'baseline')}
							>
								{formatQty(item.baseline)}
							</button>
						{/if}
					</td>

					<td class="pantry-col-expiry">
						{#if editingKey === cellKey(item.id, 'expiry_date')}
							<input
								bind:this={inputEl}
								type="date"
								class="pantry-cell-input"
								bind:value={editValue}
								onblur={() => commitEdit(item, 'expiry_date')}
								onkeydown={(e) => handleCellKeydown(e, item, 'expiry_date')}
							/>
						{:else}
							<button
								type="button"
								class="pantry-cell-btn"
								class:is-muted={!item.expiry_date}
								onclick={() => startEdit(item, 'expiry_date')}
							>
								{item.expiry_date ?? '—'}
							</button>
						{/if}
					</td>

					<td class="pantry-col-updated">
						<span class="pantry-readonly-date age-{getPantryUpdatedAge(item.updated_at)}">
							{formatPantryDate(item.updated_at)}
						</span>
					</td>

					<td class="pantry-col-actions">
						<div class="pantry-row-actions">
							<button
								type="button"
								class="pantry-icon-btn"
								title="Item details"
								aria-label="Item details"
								onclick={() => onOpenDetails(item)}
							>
								<svg
									width="15"
									height="15"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
									aria-hidden="true"
								>
									<rect width="18" height="18" x="3" y="3" rx="2" />
									<path d="M15 3v18" />
								</svg>
							</button>
							{#if confirmDeleteId === item.id}
								<button
									type="button"
									class="pantry-icon-btn is-confirm"
									title="Confirm delete"
									aria-label="Confirm delete"
									disabled={deletingId === item.id}
									onclick={() => handleDelete(item.id)}
								>
									<svg
										width="15"
										height="15"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="2.2"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path d="M20 6 9 17l-5-5" />
									</svg>
								</button>
							{:else}
								<button
									type="button"
									class="pantry-icon-btn is-danger"
									title="Delete item"
									aria-label="Delete item"
									onclick={() => handleDelete(item.id)}
								>
									<svg
										width="15"
										height="15"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path d="M3 6h18" />
										<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
										<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
									</svg>
								</button>
							{/if}
						</div>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
