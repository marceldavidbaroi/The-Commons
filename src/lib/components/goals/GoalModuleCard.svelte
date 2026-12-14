<script lang="ts">
	import {
		GOAL_TASK_PRIORITIES,
		GOAL_TASK_TAGS,
		type GoalModuleStatus,
		type GoalModuleWithTasks,
		type GoalTask,
		type GoalTaskPriority,
		type GoalTaskStatus,
		type GoalTaskTag
	} from '$lib/types/goals';
	import { buildTaskAiPrompt } from '$lib/utils/goal-prompts';
	import { markdownToPlainText } from '$lib/utils/markdown';
	import MarkdownView from '$lib/components/ui/MarkdownView.svelte';

	interface Props {
		module: GoalModuleWithTasks;
		goalId?: number;
		projectKey?: string | null;
		index?: number;
		total?: number;
		onMoveModule?: (index: number, direction: -1 | 1) => void;
		onDragStart?: (e: DragEvent) => void;
		onDragEnd?: () => void;
		onDeleteModule: (moduleId: number) => void;
		onOpenNote: (moduleId: number) => void;
		onOpenTaskDetail?: (moduleId: number, taskId: number) => void;
		onAddTask: (
			moduleId: number,
			title: string,
			estimatedMinutes: number,
			description?: string | null,
			tag?: GoalTaskTag,
			priority?: GoalTaskPriority
		) => Promise<void>;
		onLoadMoreTasks: (moduleId: number) => Promise<void>;
	}

	let {
		module,
		goalId,
		projectKey = null,
		index = 0,
		total = 1,
		onMoveModule,
		onDragStart,
		onDragEnd,
		onDeleteModule,
		onOpenNote,
		onOpenTaskDetail,
		onAddTask,
		onLoadMoreTasks
	}: Props = $props();

	let newTaskTitle = $state('');
	let newTaskTag = $state<GoalTaskTag>('feature');
	let newTaskPriority = $state<GoalTaskPriority>('medium');
	let newTaskDescription = $state('');
	let showNewTaskDescription = $state(false);
	let newTaskMinutes = $state(60);
	let addingTask = $state(false);
	let loadingMore = $state(false);
	let copiedTaskId = $state<number | null>(null);
	let specExpanded = $state(false);
	let copiedModuleMd = $state(false);

	async function handleCopyModuleMarkdown() {
		const lines = [`# ${module.title}`];
		if (module.description?.trim()) {
			lines.push('', module.description.trim());
		}
		if (module.tasks.length > 0) {
			lines.push('', '## Tasks');
			for (const t of module.tasks) {
				const check = t.status === 'done' ? 'x' : ' ';
				lines.push(`- [${check}] ${t.title} (${t.status})`);
			}
		}
		await navigator.clipboard.writeText(lines.join('\n'));
		copiedModuleMd = true;
		setTimeout(() => {
			copiedModuleMd = false;
		}, 2000);
	}

	const MODULE_STATUSES: GoalModuleStatus[] = ['pending', 'in_progress', 'completed', 'deferred'];
	const TASK_STATUSES: GoalTaskStatus[] = ['todo', 'in_progress', 'done', 'cut'];

	async function handleAddTask(e: SubmitEvent) {
		e.preventDefault();
		const trimmed = newTaskTitle.trim();
		if (!trimmed || addingTask) return;
		addingTask = true;
		try {
			const mins = Math.min(240, Math.max(15, Number(newTaskMinutes) || 60));
			const desc = newTaskDescription.trim() || null;
			await onAddTask(module.id, trimmed, mins, desc, newTaskTag, newTaskPriority);
			newTaskTitle = '';
			newTaskTag = 'feature';
			newTaskPriority = 'medium';
			newTaskDescription = '';
			showNewTaskDescription = false;
			newTaskMinutes = 60;
		} finally {
			addingTask = false;
		}
	}

	async function handleCopyTaskPrompt(task: GoalTask) {
		const prompt = buildTaskAiPrompt({
			task,
			goalId: goalId ?? 0,
			projectKey,
			moduleTitle: module.title
		});
		await navigator.clipboard.writeText(prompt);
		copiedTaskId = task.id;
		setTimeout(() => {
			if (copiedTaskId === task.id) copiedTaskId = null;
		}, 2000);
	}

	async function handleLoadMore() {
		if (loadingMore) return;
		loadingMore = true;
		try {
			await onLoadMoreTasks(module.id);
		} finally {
			loadingMore = false;
		}
	}

	const notePreview = $derived(markdownToPlainText(module.description));
</script>

<div class="goals-module-card">
	<div class="goals-module-header">
		<div class="goals-module-header-top">
			{#if total > 1 && onMoveModule}
				<span
					class="goals-drag-handle"
					draggable="true"
					ondragstart={onDragStart}
					ondragend={onDragEnd}
					title="Drag to reorder module"
					aria-hidden="true"
				>
					⋮⋮
				</span>
				<div class="goals-dod-reorder">
					<button
						type="button"
						onclick={() => onMoveModule(index, -1)}
						disabled={index === 0}
						aria-label={`Move module ${module.title} up`}
						class="goals-dod-arrow"
					>
						▲
					</button>
					<button
						type="button"
						onclick={() => onMoveModule(index, 1)}
						disabled={index === total - 1}
						aria-label={`Move module ${module.title} down`}
						class="goals-dod-arrow"
					>
						▼
					</button>
				</div>
			{/if}
			<input
				type="text"
				bind:value={module.title}
				placeholder="Module title"
				class="goals-module-title"
			/>
			<button
				type="button"
				onclick={() => (notePreview ? (specExpanded = !specExpanded) : onOpenNote(module.id))}
				class="goals-btn-secondary goals-btn-sm {notePreview ? 'goals-btn-has-note' : ''}"
				title={notePreview ? (specExpanded ? 'Collapse module spec' : 'Expand module spec') : 'Add module spec'}
			>
				{notePreview ? (specExpanded ? 'Hide Spec' : 'Read Spec •') : '+ Spec'}
			</button>
			<button
				type="button"
				onclick={() => onOpenNote(module.id)}
				class="goals-btn-secondary goals-btn-sm"
				title="Open module spec drawer"
			>
				Edit
			</button>
			<button
				type="button"
				onclick={handleCopyModuleMarkdown}
				class="goals-btn-secondary goals-btn-sm"
				title="Copy module as Markdown"
			>
				{copiedModuleMd ? 'Copied!' : 'Copy MD'}
			</button>
			<select
				bind:value={module.status}
				aria-label="Module status"
				class="goals-select-auto"
			>
				{#each MODULE_STATUSES as st}
					<option value={st}>{st.replace('_', ' ')}</option>
				{/each}
			</select>
			<button
				type="button"
				onclick={() => onDeleteModule(module.id)}
				aria-label="Delete module"
				class="goals-btn-icon"
			>
				Delete
			</button>
		</div>
		{#if notePreview && !specExpanded}
			<button
				type="button"
				onclick={() => (specExpanded = true)}
				class="goals-module-note-preview"
				title="Expand module spec"
			>
				{notePreview}
			</button>
		{:else if specExpanded && module.description}
			<div
				class="goals-markdown-box"
				style="margin-top: 8px; padding: 14px 16px; width: 100%; box-sizing: border-box;"
			>
				<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px;">
					<span class="goals-field-label" style="margin: 0;">Module Specification</span>
					<div style="display: flex; gap: 6px;">
						<button
							type="button"
							onclick={() => onOpenNote(module.id)}
							class="goals-btn-secondary goals-btn-sm"
						>
							Edit Spec
						</button>
						<button
							type="button"
							onclick={() => (specExpanded = false)}
							class="goals-btn-secondary goals-btn-sm"
						>
							Collapse
						</button>
					</div>
				</div>
				<MarkdownView content={module.description} />
			</div>
		{/if}
	</div>

	<div>
		{#if module.tasks.length === 0}
			<p class="goals-muted" style="padding: 12px 16px;">No tasks in this module yet.</p>
		{:else}
			{#each module.tasks as task (task.id)}
				<div class="goals-task-row">
					<div class="goals-task-main">
						<select
							bind:value={task.status}
							aria-label="Task status"
							class="goals-select-auto goals-pill-select goals-pill-select--status-{task.status}"
							style="padding: 3px 6px; font-size: 0.75rem;"
						>
							{#each TASK_STATUSES as st}
								<option value={st}>{st.replace('_', ' ')}</option>
							{/each}
						</select>

						<select
							value={task.tag ?? 'feature'}
							onchange={(e) => (task.tag = e.currentTarget.value as GoalTaskTag)}
							aria-label="Task tag"
							class="goals-select-auto goals-pill-select goals-pill-select--tag-{task.tag ?? 'feature'}"
							style="padding: 3px 6px; font-size: 0.75rem;"
						>
							{#each GOAL_TASK_TAGS as tg}
								<option value={tg}>{tg}</option>
							{/each}
						</select>

						<select
							value={task.priority ?? 'medium'}
							onchange={(e) => (task.priority = e.currentTarget.value as GoalTaskPriority)}
							aria-label="Task priority"
							class="goals-select-auto goals-pill-select goals-pill-select--priority-{task.priority ?? 'medium'}"
							style="padding: 3px 6px; font-size: 0.75rem;"
						>
							{#each GOAL_TASK_PRIORITIES as pr}
								<option value={pr}>{pr}</option>
							{/each}
						</select>

						<input
							type="text"
							bind:value={task.title}
							class="goals-inline-input {task.status === 'cut' ? 'goals-task-cut' : ''}"
						/>

						<div class="goals-task-meta">
							{#if onOpenTaskDetail}
								{@const hasDetails = Boolean(
									task.description ||
										task.resolution_note ||
										task.external_ref ||
										markdownToPlainText(task.acceptance_note)
								)}
								<button
									type="button"
									onclick={() => onOpenTaskDetail(module.id, task.id)}
									class="goals-btn-secondary goals-btn-sm {hasDetails ? 'goals-btn-has-note' : ''}"
									title="View / edit task details"
								>
									{hasDetails ? 'Details •' : 'Details'}
								</button>
							{/if}

							<button
								type="button"
								onclick={() => handleCopyTaskPrompt(task)}
								class="goals-btn-secondary goals-btn-sm"
								title="Copy AI Prompt for this task"
							>
								{copiedTaskId === task.id ? 'Copied!' : 'AI Prompt'}
							</button>
						</div>
					</div>
				</div>
			{/each}
		{/if}
	</div>

	{#if module.hasMoreTasks}
		<div class="goals-load-more">
			<button
				type="button"
				onclick={handleLoadMore}
				disabled={loadingMore}
				class="goals-btn-secondary goals-btn-sm"
			>
				{loadingMore ? 'Loading tasks...' : 'Load more tasks'}
			</button>
		</div>
	{/if}

	<form onsubmit={handleAddTask} class="goals-module-footer" style="flex-direction: column; align-items: stretch; gap: 8px;">
		<div style="display: flex; align-items: center; gap: 8px;">
			<select
				bind:value={newTaskTag}
				aria-label="New task tag"
				class="goals-select-auto goals-pill-select goals-pill-select--tag-{newTaskTag}"
				style="padding: 5px 8px; font-size: 0.75rem;"
			>
				{#each GOAL_TASK_TAGS as tg}
					<option value={tg}>{tg}</option>
				{/each}
			</select>
			<select
				bind:value={newTaskPriority}
				aria-label="New task priority"
				class="goals-select-auto goals-pill-select goals-pill-select--priority-{newTaskPriority}"
				style="padding: 5px 8px; font-size: 0.75rem;"
			>
				{#each GOAL_TASK_PRIORITIES as pr}
					<option value={pr}>{pr}</option>
				{/each}
			</select>
			<input
				type="text"
				bind:value={newTaskTitle}
				placeholder="+ Add Task..."
				class="goals-input"
				style="flex: 1;"
			/>
			<button
				type="button"
				onclick={() => (showNewTaskDescription = !showNewTaskDescription)}
				class="goals-btn-secondary goals-btn-sm"
				title="Add task description"
			>
				{showNewTaskDescription ? 'Hide Desc' : '+ Desc'}
			</button>
			<input
				type="number"
				min="15"
				max="240"
				step="15"
				bind:value={newTaskMinutes}
				aria-label="Estimated minutes"
				class="goals-num-input"
			/>
			<span class="goals-muted" style="font-size: 0.75rem;">m</span>
			<button
				type="submit"
				disabled={!newTaskTitle.trim() || addingTask}
				class="goals-btn-primary goals-btn-sm"
			>
				{addingTask ? 'Adding...' : 'Add'}
			</button>
		</div>
		{#if showNewTaskDescription}
			<textarea
				rows="2"
				bind:value={newTaskDescription}
				placeholder="Optional task description (repro steps, target files, context)..."
				class="goals-textarea"
			></textarea>
		{/if}
	</form>
</div>
