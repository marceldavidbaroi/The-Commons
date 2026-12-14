<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import {
		GOAL_TASK_PRIORITIES,
		GOAL_TASK_TAGS,
		type GoalTask,
		type GoalTaskPriority,
		type GoalTaskStatus,
		type GoalTaskTag
	} from '$lib/types/goals';
	import { buildTaskAiPrompt, buildTaskCommonsPrompt } from '$lib/utils/goal-prompts';
	import MarkdownEditor from '$lib/components/ui/MarkdownEditor.svelte';
	import MarkdownView from '$lib/components/ui/MarkdownView.svelte';

	interface Props {
		open: boolean;
		task: GoalTask | null;
		goalId: number;
		projectKey?: string | null;
		onClose: () => void;
		onSave?: (task: GoalTask) => Promise<void> | void;
		onDelete?: (taskId: number) => Promise<void> | void;
	}

	let { open, task, goalId, projectKey = null, onClose, onSave, onDelete }: Props = $props();
	let copied = $state(false);
	let copiedId = $state(false);
	let deleting = $state(false);
	let saving = $state(false);

	const TASK_STATUSES: GoalTaskStatus[] = ['todo', 'in_progress', 'done', 'cut'];

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && open) {
			onClose();
		}
	}

	async function handleCopyId() {
		if (!task) return;
		await navigator.clipboard.writeText(buildTaskCommonsPrompt(task.id));
		copiedId = true;
		setTimeout(() => {
			copiedId = false;
		}, 2000);
	}

	async function handleCopyPrompt() {
		if (!task) return;
		const prompt = buildTaskAiPrompt({ task, goalId, projectKey });
		await navigator.clipboard.writeText(prompt);
		copied = true;
		setTimeout(() => {
			copied = false;
		}, 2000);
	}

	async function handleDelete() {
		if (!task || !onDelete || deleting) return;
		deleting = true;
		try {
			await onDelete(task.id);
		} finally {
			deleting = false;
		}
	}

	async function handleSave() {
		if (!task || !onSave || saving) return;
		saving = true;
		try {
			await onSave(task);
		} finally {
			saving = false;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open && task}
	<div
		class="goals-drawer-backdrop"
		onclick={onClose}
		role="presentation"
		transition:fade={{ duration: 180, easing: cubicOut }}
	></div>

	<aside
		class="goals-drawer"
		style="width: min(720px, 100vw); max-width: 720px;"
		aria-label="Task Details"
		transition:fly={{ x: 520, duration: 220, easing: cubicOut }}
	>
		<div class="goals-drawer-header">
			<div class="goals-drawer-titles">
				<div style="display: flex; align-items: center; gap: 6px;">
					<span class="goals-drawer-kicker">Task #{task.id}</span>
					{#if task.source === 'api'}
						<span class="goals-count-pill">API</span>
					{/if}
				</div>
				<h2 class="goals-drawer-title">{task.title || 'Untitled Task'}</h2>
			</div>
			<div style="display: flex; align-items: center; gap: 8px;">
				<button
					type="button"
					onclick={handleCopyId}
					class="goals-btn-secondary goals-btn-sm"
					title={`Copy .commons prompt for Task #${task.id}`}
					aria-label={`Copy .commons prompt for Task #${task.id}`}
				>
					{copiedId ? 'Copied!' : 'Copy ID'}
				</button>
				<button type="button" onclick={handleCopyPrompt} class="goals-btn-secondary goals-btn-sm">
					{copied ? 'Copied!' : 'Copy AI Prompt'}
				</button>
				{#if onSave}
					<button
						type="button"
						onclick={handleSave}
						disabled={saving}
						class="goals-btn-primary goals-btn-sm"
					>
						{saving ? 'Saving...' : 'Save'}
					</button>
				{/if}
				<button type="button" onclick={onClose} class="goals-btn-secondary goals-btn-sm">
					{onSave ? 'Close' : 'Done'}
				</button>
			</div>
		</div>

		<div
			class="goals-drawer-body"
			style="padding: 16px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 14px; cursor: default;"
		>
			<div>
				<label for="task-detail-title-input" class="goals-field-label">Title</label>
				<input
					id="task-detail-title-input"
					type="text"
					bind:value={task.title}
					class="goals-input"
					style="width: 100%;"
				/>
			</div>

			<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px;">
				<div>
					<label for="task-detail-status" class="goals-field-label">Status</label>
					<select
						id="task-detail-status"
						bind:value={task.status}
						class="goals-select-auto goals-pill-select goals-pill-select--status-{task.status}"
					>
						{#each TASK_STATUSES as st}
							<option value={st}>{st.replace('_', ' ')}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="task-detail-tag" class="goals-field-label">Tag</label>
					<select
						id="task-detail-tag"
						value={task.tag ?? 'feature'}
						onchange={(e) => {
							if (task) task.tag = e.currentTarget.value as GoalTaskTag;
						}}
						class="goals-select-auto goals-pill-select goals-pill-select--tag-{task.tag ?? 'feature'}"
					>
						{#each GOAL_TASK_TAGS as tg}
							<option value={tg}>{tg}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="task-detail-priority" class="goals-field-label">Priority</label>
					<select
						id="task-detail-priority"
						value={task.priority ?? 'medium'}
						onchange={(e) => {
							if (task) task.priority = e.currentTarget.value as GoalTaskPriority;
						}}
						class="goals-select-auto goals-pill-select goals-pill-select--priority-{task.priority ?? 'medium'}"
					>
						{#each GOAL_TASK_PRIORITIES as pr}
							<option value={pr}>{pr}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="task-detail-est" class="goals-field-label">Est (min)</label>
					<input
						id="task-detail-est"
						type="number"
						min="15"
						max="240"
						step="15"
						bind:value={task.estimated_minutes}
						class="goals-num-input {task.estimated_minutes > 180 ? 'is-warning' : ''}"
					/>
				</div>

				<div>
					<label for="task-detail-act" class="goals-field-label">Act (min)</label>
					<input
						id="task-detail-act"
						type="number"
						min="0"
						step="15"
						value={task.actual_minutes ?? 0}
						oninput={(e) => {
							if (task) task.actual_minutes = Number(e.currentTarget.value) || 0;
						}}
						class="goals-num-input"
					/>
				</div>

				<div>
					<label for="task-detail-due" class="goals-field-label">Due Date</label>
					<input
						id="task-detail-due"
						type="date"
						value={task.due_date ?? ''}
						oninput={(e) => {
							if (task) task.due_date = e.currentTarget.value || null;
						}}
						class="goals-date-sm"
					/>
				</div>
			</div>

			<div>
				<label for="task-detail-desc" class="goals-field-label">Description</label>
				{#key task.id}
					<MarkdownEditor
						id="task-detail-desc"
						value={task.description}
						onChange={(val) => {
							if (task) task.description = val;
						}}
						rows={6}
						defaultMode="auto"
						emptyText="No description yet."
						placeholder="Detailed issue context in GFM (- [ ] checklist, **bold**, ```mermaid)..."
						ariaLabel="Task description"
					/>
				{/key}
			</div>

			<div>
				<label for="task-detail-acceptance" class="goals-field-label">Acceptance Note</label>
				{#key task.id}
					<MarkdownEditor
						id="task-detail-acceptance"
						value={task.acceptance_note}
						onChange={(val) => {
							if (task) task.acceptance_note = val;
						}}
						rows={4}
						defaultMode="auto"
						emptyText="No acceptance note yet."
						placeholder="Acceptance criteria or verification notes in GFM..."
						ariaLabel="Task acceptance note"
					/>
				{/key}
			</div>

			{#if task.resolution_note}
				<div>
					<div class="goals-field-label">Resolution Note</div>
					<div class="goals-markdown-box">
						<MarkdownView content={task.resolution_note} />
					</div>
				</div>
			{/if}

			{#if task.external_ref}
				<div>
					<div class="goals-field-label">External Ref</div>
					<code style="font-size: 0.85rem;">{task.external_ref}</code>
				</div>
			{/if}
		</div>

		{#if onDelete}
			<div class="goals-drawer-footer" style="display: flex; justify-content: flex-end;">
				<button
					type="button"
					onclick={handleDelete}
					disabled={deleting}
					class="goals-btn-danger-outline goals-btn-sm"
				>
					{deleting ? 'Deleting...' : 'Delete Task'}
				</button>
			</div>
		{/if}
	</aside>
{/if}
