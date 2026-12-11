<script lang="ts">
	import type { DefinitionOfDoneItem } from '$lib/types/goals';
	import MarkdownView from '$lib/components/ui/MarkdownView.svelte';

	interface Props {
		items: DefinitionOfDoneItem[];
		goalId: number;
		milestoneId?: number | null;
		onChange: (items: DefinitionOfDoneItem[]) => void;
		onToggleDone?: (dodId: number, isDone: boolean) => Promise<void> | void;
	}

	let { items, goalId, milestoneId = null, onChange, onToggleDone }: Props = $props();

	let newCriterion = $state('');
	let togglingId = $state<number | null>(null);
	let editingId = $state<number | null>(null);

	async function handleToggle(item: DefinitionOfDoneItem) {
		if (item.id < 0 || togglingId === item.id) return;
		const nextDone = !item.is_done;
		if (onToggleDone) {
			togglingId = item.id;
			try {
				await onToggleDone(item.id, nextDone);
			} finally {
				if (togglingId === item.id) togglingId = null;
			}
		} else {
			onChange(
				items.map((i) =>
					i.id === item.id
						? {
								...i,
								is_done: nextDone,
								completed_at: nextDone ? new Date().toISOString() : null,
								completed_by: nextDone ? 'human' : null
							}
						: i
				)
			);
		}
	}

	function addCriterion() {
		const trimmed = newCriterion.trim();
		if (!trimmed) return;
		const nextOrder = items.length > 0 ? Math.max(...items.map((i) => i.sort_order)) + 1 : 0;
		const tempId = -Math.floor(Date.now() + Math.random() * 1000);
		onChange([
			...items,
			{
				id: tempId,
				goal_id: goalId,
				milestone_id: milestoneId,
				criterion: trimmed,
				sort_order: nextOrder
			}
		]);
		newCriterion = '';
	}

	function updateCriterion(id: number, value: string) {
		onChange(items.map((item) => (item.id === id ? { ...item, criterion: value } : item)));
	}

	function removeCriterion(id: number) {
		onChange(items.filter((item) => item.id !== id));
	}

	function moveItem(index: number, direction: -1 | 1) {
		const target = index + direction;
		if (target < 0 || target >= items.length) return;
		const copy = [...items];
		const [moved] = copy.splice(index, 1);
		copy.splice(target, 0, moved);
		onChange(copy.map((item, idx) => ({ ...item, sort_order: idx })));
	}
</script>

<div style="display: flex; flex-direction: column; gap: 8px;">
	{#if items.length === 0}
		<p class="goals-muted">No Definition of Done criteria yet.</p>
	{:else}
		<ul class="goals-dod-list">
			{#each items as item, idx (item.id)}
				<li class="goals-dod-item">
					{#if item.id > 0}
						<input
							type="checkbox"
							checked={Boolean(item.is_done)}
							disabled={togglingId === item.id}
							onchange={() => handleToggle(item)}
							aria-label={`Mark "${item.criterion}" done`}
						/>
					{/if}
					<div class="goals-dod-reorder">
						<button
							type="button"
							onclick={() => moveItem(idx, -1)}
							disabled={idx === 0}
							aria-label="Move up"
							class="goals-dod-arrow"
						>
							▲
						</button>
						<button
							type="button"
							onclick={() => moveItem(idx, 1)}
							disabled={idx === items.length - 1}
							aria-label="Move down"
							class="goals-dod-arrow"
						>
							▼
						</button>
					</div>
					{#if editingId === item.id}
						<input
							type="text"
							value={item.criterion}
							oninput={(e) => updateCriterion(item.id, e.currentTarget.value)}
							onblur={() => (editingId = null)}
							onkeydown={(e) => {
								if (e.key === 'Enter' || e.key === 'Escape') editingId = null;
							}}
							placeholder="Binary pass/fail condition (Markdown supported)..."
							class="goals-inline-input"
							style={item.is_done ? 'text-decoration: line-through; opacity: 0.7;' : ''}
						/>
					{:else}
						<div
							class="goals-inline-input"
							style="cursor: pointer; padding: 4px 6px; {item.is_done ? 'text-decoration: line-through; opacity: 0.7;' : ''}"
							ondblclick={() => (editingId = item.id)}
							title="Double-click or click Edit to modify"
						>
							<MarkdownView content={item.criterion} />
						</div>
					{/if}
					<button
						type="button"
						onclick={() => (editingId = editingId === item.id ? null : item.id)}
						class="goals-btn-secondary goals-btn-sm"
						aria-label={editingId === item.id ? 'Done editing criterion' : 'Edit criterion'}
					>
						{editingId === item.id ? 'Done' : 'Edit'}
					</button>
					{#if item.is_done && item.completed_by}
						<span class="goals-count-pill" title={`Completed by ${item.completed_by}`}>
							{item.completed_by}
						</span>
					{/if}
					<button
						type="button"
						onclick={() => removeCriterion(item.id)}
						aria-label="Delete criterion"
						class="goals-btn-icon"
					>
						✕
					</button>
				</li>
			{/each}
		</ul>
	{/if}

	<form
		onsubmit={(e) => {
			e.preventDefault();
			addCriterion();
		}}
		class="goals-inline-form"
	>
		<input
			type="text"
			bind:value={newCriterion}
			placeholder="+ Add Criterion..."
			class="goals-input"
			style="flex: 1;"
		/>
		<button type="submit" disabled={!newCriterion.trim()} class="goals-btn-secondary">
			Add
		</button>
	</form>
</div>
