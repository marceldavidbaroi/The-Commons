<script lang="ts">
	import {
		GOAL_TASK_PRIORITIES,
		GOAL_TASK_TAGS,
		type GoalTaskPriority,
		type GoalTaskTag
	} from '$lib/types/goals';
	import MarkdownEditor from '$lib/components/ui/MarkdownEditor.svelte';
	import type {
		CreateGoalTaskDirectInput,
		GoalFilterOptions
	} from '$lib/services/goals-service';

	interface Props {
		open: boolean;
		creating?: boolean;
		options: GoalFilterOptions;
		initialGoalId?: number | null;
		initialMilestoneId?: number | null;
		initialModuleId?: number | null;
		onCreate: (input: CreateGoalTaskDirectInput) => Promise<void> | void;
		onClose: () => void;
	}

	let {
		open,
		creating = false,
		options,
		initialGoalId = null,
		initialMilestoneId = null,
		initialModuleId = null,
		onCreate,
		onClose
	}: Props = $props();

	let selectedGoalId = $state<number | null>(null);
	let selectedMilestoneId = $state<number | null>(null);
	let selectedModuleId = $state<number | null>(null);
	let title = $state('');
	let tag = $state<GoalTaskTag>('feature');
	let priority = $state<GoalTaskPriority>('medium');
	let estimatedMinutes = $state(60);
	let dueDate = $state('');
	let description = $state('');

	const effectiveGoalId = $derived(
		selectedGoalId ?? initialGoalId ?? options.goals[0]?.id ?? null
	);

	const availableMilestones = $derived(
		effectiveGoalId ? options.milestones.filter((m) => m.goal_id === effectiveGoalId) : []
	);

	const effectiveMilestoneId = $derived.by(() => {
		if (selectedMilestoneId && availableMilestones.some((m) => m.id === selectedMilestoneId)) {
			return selectedMilestoneId;
		}
		if (initialMilestoneId && availableMilestones.some((m) => m.id === initialMilestoneId)) {
			return initialMilestoneId;
		}
		return availableMilestones[0]?.id ?? null;
	});

	const availableModules = $derived(
		effectiveMilestoneId
			? options.modules.filter((mod) => mod.milestone_id === effectiveMilestoneId)
			: []
	);

	const effectiveModuleId = $derived.by(() => {
		if (selectedModuleId && availableModules.some((m) => m.id === selectedModuleId)) {
			return selectedModuleId;
		}
		if (initialModuleId && availableModules.some((m) => m.id === initialModuleId)) {
			return initialModuleId;
		}
		return availableModules[0]?.id ?? null;
	});

	function resetForm() {
		selectedGoalId = null;
		selectedMilestoneId = null;
		selectedModuleId = null;
		title = '';
		tag = 'feature';
		priority = 'medium';
		estimatedMinutes = 60;
		dueDate = '';
		description = '';
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		const trimmed = title.trim();
		if (!trimmed || !effectiveModuleId || creating) return;
		await onCreate({
			module_id: effectiveModuleId,
			title: trimmed,
			tag,
			priority,
			estimated_minutes: estimatedMinutes,
			due_date: dueDate || null,
			description: description.trim() || null
		});
		resetForm();
	}

	function handleClose() {
		if (creating) return;
		resetForm();
		onClose();
	}
</script>

{#if open}
	<div
		class="goals-modal-backdrop"
		role="dialog"
		aria-modal="true"
		aria-labelledby="create-goal-task-title"
	>
		<div class="goals-modal" style="max-width: 520px;">
			<h2 id="create-goal-task-title" class="goals-modal-title">New Goal Task</h2>
			<form onsubmit={handleSubmit} style="display: flex; flex-direction: column; gap: 12px;">
				<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;">
					<div>
						<label for="new-task-goal" class="goals-field-label">Goal</label>
						<select
							id="new-task-goal"
							class="goals-select"
							value={effectiveGoalId ?? ''}
							onchange={(e) => {
								selectedGoalId = e.currentTarget.value ? Number(e.currentTarget.value) : null;
								selectedMilestoneId = null;
								selectedModuleId = null;
							}}
							required
						>
							{#if options.goals.length === 0}
								<option value="">No goals</option>
							{/if}
							{#each options.goals as g (g.id)}
								<option value={g.id}>{g.title}</option>
							{/each}
						</select>
					</div>

					<div>
						<label for="new-task-milestone" class="goals-field-label">Milestone</label>
						<select
							id="new-task-milestone"
							class="goals-select"
							value={effectiveMilestoneId ?? ''}
							onchange={(e) => {
								selectedMilestoneId = e.currentTarget.value ? Number(e.currentTarget.value) : null;
								selectedModuleId = null;
							}}
							disabled={availableMilestones.length === 0}
							required
						>
							{#if availableMilestones.length === 0}
								<option value="">No milestones</option>
							{/if}
							{#each availableMilestones as ms (ms.id)}
								<option value={ms.id}>{ms.title}</option>
							{/each}
						</select>
					</div>

					<div>
						<label for="new-task-module" class="goals-field-label">Module</label>
						<select
							id="new-task-module"
							class="goals-select"
							value={effectiveModuleId ?? ''}
							onchange={(e) => {
								selectedModuleId = e.currentTarget.value ? Number(e.currentTarget.value) : null;
							}}
							disabled={availableModules.length === 0}
							required
						>
							{#if availableModules.length === 0}
								<option value="">No modules</option>
							{/if}
							{#each availableModules as mod (mod.id)}
								<option value={mod.id}>{mod.title}</option>
							{/each}
						</select>
					</div>
				</div>

				<div>
					<label for="new-task-title" class="goals-field-label">Title</label>
					<input
						id="new-task-title"
						type="text"
						class="goals-input"
						style="width: 100%;"
						placeholder="e.g. Implement cursor pagination"
						bind:value={title}
						required
					/>
				</div>

				<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px;">
					<div>
						<label for="new-task-tag" class="goals-field-label">Tag</label>
						<select id="new-task-tag" class="goals-select" bind:value={tag}>
							{#each GOAL_TASK_TAGS as tg}
								<option value={tg}>{tg}</option>
							{/each}
						</select>
					</div>

					<div>
						<label for="new-task-priority" class="goals-field-label">Priority</label>
						<select id="new-task-priority" class="goals-select" bind:value={priority}>
							{#each GOAL_TASK_PRIORITIES as pr}
								<option value={pr}>{pr}</option>
							{/each}
						</select>
					</div>

					<div>
						<label for="new-task-est" class="goals-field-label">Est (min)</label>
						<input
							id="new-task-est"
							type="number"
							min="15"
							max="240"
							step="15"
							class="goals-input"
							style="width: 100%;"
							bind:value={estimatedMinutes}
						/>
					</div>

					<div>
						<label for="new-task-due" class="goals-field-label">Due Date</label>
						<input
							id="new-task-due"
							type="date"
							class="goals-input"
							style="width: 100%;"
							bind:value={dueDate}
						/>
					</div>
				</div>

				<div>
					<label for="new-task-desc" class="goals-field-label">Description</label>
					<MarkdownEditor
						id="new-task-desc"
						value={description}
						onChange={(val) => (description = val ?? '')}
						rows={4}
						placeholder="Optional context or acceptance criteria..."
						ariaLabel="Task description"
					/>
				</div>

				<div class="goals-modal-actions">
					<button
						type="button"
						onclick={handleClose}
						disabled={creating}
						class="goals-btn-secondary"
					>
						Cancel
					</button>
					<button
						type="submit"
						disabled={creating || !title.trim() || !effectiveModuleId}
						class="goals-btn-primary"
					>
						{creating ? 'Creating...' : 'Create Task'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
