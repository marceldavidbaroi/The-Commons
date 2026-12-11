<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { goalsStore } from '$lib/state/goals.svelte';
	import type { MilestoneStatus } from '$lib/types/goals';
	import { useUnsavedGuard } from '$lib/components/goals/useUnsavedGuard.svelte';
	import UnsavedChangesDialog from '$lib/components/goals/UnsavedChangesDialog.svelte';
	import DeleteMilestoneDialog from '$lib/components/goals/DeleteMilestoneDialog.svelte';
	import DodCriteriaList from '$lib/components/goals/DodCriteriaList.svelte';
	import GoalModuleCard from '$lib/components/goals/GoalModuleCard.svelte';
	import RichNoteDrawer from '$lib/components/goals/RichNoteDrawer.svelte';
	import TaskDetailDrawer from '$lib/components/goals/TaskDetailDrawer.svelte';
	import MarkdownView from '$lib/components/ui/MarkdownView.svelte';
	import { markdownToPlainText } from '$lib/utils/markdown';

	let errorMsg = $state<string | null>(null);
	let copiedMilestoneMd = $state(false);
	let newModuleTitle = $state('');
	let addingModule = $state(false);
	let deleteDialogOpen = $state(false);
	let deletingMilestone = $state(false);
	let deleteError = $state<string | null>(null);
	let activeDrawer = $state<
		| { type: 'module'; moduleId: number }
		| { type: 'task'; moduleId: number; taskId: number }
		| { type: 'taskDetail'; moduleId: number; taskId: number }
		| { type: 'retro' }
		| null
	>(null);
	let draggedModuleIdx = $state<number | null>(null);
	let dragOverModuleIdx = $state<number | null>(null);

	const activeNoteModule = $derived(
		activeDrawer?.type === 'module'
			? (goalsStore.milestoneDraft?.modules.find((m) => m.id === activeDrawer.moduleId) ?? null)
			: null
	);

	const activeNoteTask = $derived(
		activeDrawer?.type === 'task'
			? (goalsStore.milestoneDraft?.modules
					.find((m) => m.id === activeDrawer.moduleId)
					?.tasks.find((t) => t.id === activeDrawer.taskId) ?? null)
			: null
	);

	const activeDetailTask = $derived(
		activeDrawer?.type === 'taskDetail'
			? (goalsStore.milestoneDraft?.modules
					.find((m) => m.id === activeDrawer.moduleId)
					?.tasks.find((t) => t.id === activeDrawer.taskId) ?? null)
			: null
	);

	const retroPreview = $derived(markdownToPlainText(goalsStore.milestoneDraft?.retrospective_note ?? null));

	const goalId = $derived(Number($page.params.id));
	const milestoneId = $derived(Number($page.params.milestoneId));

	$effect(() => {
		if (!Number.isFinite(milestoneId)) return;
		errorMsg = null;
		goalsStore.loadMilestoneDetail(milestoneId).catch((err) => {
			errorMsg = err instanceof Error ? err.message : 'Failed to load milestone';
		});
	});

	const guard = useUnsavedGuard({
		isDirty: () => goalsStore.isMilestoneDirty,
		onSave: () => goalsStore.commitMilestoneSave(),
		onDiscard: () => goalsStore.clearMilestoneDraft()
	});

	async function handleSave() {
		errorMsg = null;
		try {
			await goalsStore.commitMilestoneSave();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to save milestone';
		}
	}

	async function handleCopyMilestoneMarkdown() {
		const draft = goalsStore.milestoneDraft;
		if (!draft) return;
		const lines = [`# ${draft.title} (${draft.status})`];
		if (draft.retrospective_note?.trim()) {
			lines.push('', '## Retrospective', '', draft.retrospective_note.trim());
		}
		if (draft.dod_items.length > 0) {
			lines.push('', '## Definition of Done');
			for (const item of draft.dod_items) {
				lines.push(`- [${item.is_done ? 'x' : ' '}] ${item.criterion}`);
			}
		}
		for (const mod of draft.modules) {
			lines.push('', `## Module: ${mod.title}`);
			if (mod.description?.trim()) {
				lines.push('', mod.description.trim());
			}
			if (mod.tasks.length > 0) {
				lines.push('', '### Tasks');
				for (const t of mod.tasks) {
					lines.push(`- [${t.status === 'done' ? 'x' : ' '}] ${t.title} (${t.status})`);
				}
			}
		}
		await navigator.clipboard.writeText(lines.join('\n'));
		copiedMilestoneMd = true;
		setTimeout(() => {
			copiedMilestoneMd = false;
		}, 2000);
	}

	async function handleAddModule(e: SubmitEvent) {
		e.preventDefault();
		const trimmed = newModuleTitle.trim();
		if (!trimmed || addingModule) return;
		addingModule = true;
		errorMsg = null;
		try {
			await goalsStore.addModule(milestoneId, trimmed);
			newModuleTitle = '';
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to add module';
		} finally {
			addingModule = false;
		}
	}

	function handleDeleteModule(moduleId: number) {
		if (!goalsStore.milestoneDraft) return;
		goalsStore.milestoneDraft.modules = goalsStore.milestoneDraft.modules.filter(
			(m) => m.id !== moduleId
		);
	}

	const MILESTONE_STATUSES: MilestoneStatus[] = ['locked', 'in_progress', 'passed', 'slipped'];

	async function handleConfirmDeleteMilestone() {
		if (deletingMilestone) return;
		deletingMilestone = true;
		deleteError = null;
		try {
			await goalsStore.deleteMilestone(milestoneId, goalId);
			deleteDialogOpen = false;
			await goto(`/goal/${goalId}`);
		} catch (err) {
			deleteError = err instanceof Error ? err.message : 'Failed to delete milestone';
		} finally {
			deletingMilestone = false;
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
			e.preventDefault();
			if (goalsStore.isMilestoneDirty && !goalsStore.milestoneSaving) {
				handleSave();
			}
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="goals-detail-page">
	<div class="goals-sticky-bar">
		<div class="goals-sticky-bar-inner">
			<a href={`/goal/${goalId}`} class="goals-back-link">
				← {goalsStore.milestoneDraft?.goal_title ?? 'Goal'}
			</a>
			<div class="goals-bar-actions">
				{#if goalsStore.isMilestoneDirty}
					<span class="goals-dirty-indicator">Unsaved edits</span>
				{/if}
				{#if goalsStore.milestoneDraft}
					<button
						type="button"
						onclick={() => {
							deleteError = null;
							deleteDialogOpen = true;
						}}
						disabled={goalsStore.milestoneSaving || deletingMilestone}
						class="goals-btn-danger-outline"
					>
						Delete
					</button>
				{/if}
				<button
					type="button"
					onclick={() => goalsStore.clearMilestoneDraft()}
					disabled={!goalsStore.isMilestoneDirty || goalsStore.milestoneSaving}
					class="goals-btn-secondary"
				>
					Cancel
				</button>
				<button
					type="button"
					onclick={handleSave}
					disabled={!goalsStore.isMilestoneDirty || goalsStore.milestoneSaving}
					class="goals-btn-primary"
				>
					{goalsStore.milestoneSaving ? 'Saving...' : 'Save'}
				</button>
			</div>
		</div>
	</div>

	<div class="goals-detail-container">
		{#if errorMsg}
			<div class="goals-error" style="margin-bottom: 16px;">{errorMsg}</div>
		{/if}

		{#if goalsStore.milestoneLoading && !goalsStore.milestoneDraft}
			<p class="goals-muted">Loading milestone...</p>
		{:else if goalsStore.milestoneDraft}
			{@const draft = goalsStore.milestoneDraft}
			<div class="goals-sections">
				<section class="goals-section">
					<div class="goals-title-row">
						<input
							type="text"
							bind:value={draft.title}
							placeholder="Milestone Title"
							class="goals-title-input"
						/>
						<button
							type="button"
							onclick={handleCopyMilestoneMarkdown}
							class="goals-btn-secondary goals-btn-sm"
							title="Copy milestone as Markdown"
						>
							{copiedMilestoneMd ? 'Copied!' : 'Copy MD'}
						</button>
						<select
							bind:value={draft.status}
							aria-label="Milestone status"
							class="goals-select-auto"
						>
							{#each MILESTONE_STATUSES as st}
								<option value={st}>{st.replace('_', ' ')}</option>
							{/each}
						</select>
					</div>

					<div class="goals-grid-2">
						<div>
							<label for="m-start" class="goals-field-label">Start Date</label>
							<input
								id="m-start"
								type="date"
								value={draft.start_date ?? ''}
								oninput={(e) => (draft.start_date = e.currentTarget.value || null)}
								class="goals-input"
							/>
						</div>
						<div>
							<label for="m-due" class="goals-field-label">Due Date</label>
							<input
								id="m-due"
								type="date"
								value={draft.due_date ?? ''}
								oninput={(e) => (draft.due_date = e.currentTarget.value || null)}
								class="goals-input"
							/>
						</div>
					</div>

					<div>
						<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
							<span class="goals-field-label" style="margin-bottom: 0;">Retrospective Note</span>
							<button
								type="button"
								onclick={() => (activeDrawer = { type: 'retro' })}
								class="goals-btn-secondary goals-btn-sm {retroPreview ? 'goals-btn-has-note' : ''}"
							>
								{retroPreview ? 'Note •' : '+ Note'}
							</button>
						</div>
						{#if retroPreview}
							<div class="goals-markdown-box" style="padding: 10px 12px;">
								<MarkdownView content={draft.retrospective_note} />
							</div>
						{:else}
							<button
								type="button"
								onclick={() => (activeDrawer = { type: 'retro' })}
								class="goals-module-note-preview goals-muted"
								style="width: 100%; text-align: left;"
							>
								Add post-milestone review or scope-cut notes...
							</button>
						{/if}
					</div>
				</section>

				<section class="goals-section">
					<h2 class="goals-section-title">Milestone Definition of Done</h2>
					<DodCriteriaList
						items={draft.dod_items}
						goalId={draft.goal_id}
						milestoneId={draft.id}
						onChange={(items) => (draft.dod_items = items)}
						onToggleDone={(dodId, isDone) => goalsStore.toggleDodDone(dodId, isDone)}
					/>
				</section>

				<div style="display: flex; flex-direction: column; gap: 16px;">
					<div class="goals-modules-header">
						<h2 class="goals-section-title">Modules ({draft.modules.length})</h2>
						<form onsubmit={handleAddModule} class="goals-inline-form" style="padding-top: 0; flex: 1; justify-content: flex-end;">
							<input
								type="text"
								bind:value={newModuleTitle}
								placeholder="New module title..."
								class="goals-input"
								style="flex: 1; min-width: 180px; max-width: 320px;"
							/>
							<button
								type="submit"
								disabled={!newModuleTitle.trim() || addingModule}
								class="goals-btn-primary"
							>
								{addingModule ? 'Adding...' : '+ Add Module'}
							</button>
						</form>
					</div>

					{#if draft.modules.length === 0}
						<div class="goals-empty" style="margin-top: 0;">
							No modules yet. Add a module above to break this milestone into tasks.
						</div>
					{:else}
						{#each draft.modules as mod, idx (mod.id)}
							<div
								role="listitem"
								class="goals-module-drop-wrap {dragOverModuleIdx === idx && draggedModuleIdx !== idx ? 'is-drag-over' : ''}"
								ondragover={(e) => {
									if (draggedModuleIdx === null) return;
									e.preventDefault();
									dragOverModuleIdx = idx;
								}}
								ondrop={(e) => {
									e.preventDefault();
									if (draggedModuleIdx !== null && draggedModuleIdx !== idx) {
										goalsStore.reorderModules(draggedModuleIdx, idx);
									}
									draggedModuleIdx = null;
									dragOverModuleIdx = null;
								}}
							>
								<GoalModuleCard
									module={mod}
									goalId={draft.goal_id}
									projectKey={goalsStore.goalDraft?.id === draft.goal_id ? goalsStore.goalDraft.project_key : null}
									index={idx}
									total={draft.modules.length}
									onMoveModule={(i, dir) => goalsStore.reorderModules(i, i + dir)}
									onDragStart={(e) => {
										draggedModuleIdx = idx;
										if (e.dataTransfer) {
											e.dataTransfer.effectAllowed = 'move';
											e.dataTransfer.setData('text/plain', String(mod.id));
										}
									}}
									onDragEnd={() => {
										draggedModuleIdx = null;
										dragOverModuleIdx = null;
									}}
									onDeleteModule={handleDeleteModule}
									onOpenNote={(modId) => (activeDrawer = { type: 'module', moduleId: modId })}
									onOpenTaskNote={(modId, taskId) =>
										(activeDrawer = { type: 'task', moduleId: modId, taskId })}
									onOpenTaskDetail={(modId, taskId) =>
										(activeDrawer = { type: 'taskDetail', moduleId: modId, taskId })}
									onAddTask={(modId, title, mins, desc) =>
										goalsStore.addTask(modId, title, mins, desc)}
									onDeleteTask={async (modId, taskId) => {
										if (
											(activeDrawer?.type === 'task' || activeDrawer?.type === 'taskDetail') &&
											activeDrawer.taskId === taskId
										) {
											activeDrawer = null;
										}
										await goalsStore.deleteTask(modId, taskId);
									}}
									onLoadMoreTasks={(modId) => goalsStore.loadMoreModuleTasks(modId)}
								/>
							</div>
						{/each}
					{/if}
				</div>
			</div>
		{/if}
	</div>
</div>

<UnsavedChangesDialog
	open={guard.open}
	saving={guard.saving}
	onSaveAndLeave={guard.saveAndLeave}
	onDiscard={guard.discardAndLeave}
	onCancel={guard.cancelLeave}
/>

{#if deleteDialogOpen && goalsStore.milestoneDraft}
	<DeleteMilestoneDialog
		open={true}
		milestoneTitle={goalsStore.milestoneDraft.title}
		deleting={deletingMilestone}
		error={deleteError}
		onConfirm={handleConfirmDeleteMilestone}
		onCancel={() => {
			deleteDialogOpen = false;
			deleteError = null;
		}}
	/>
{/if}

<RichNoteDrawer
	open={activeDrawer?.type === 'retro' || activeNoteModule !== null || activeNoteTask !== null}
	noteKey={activeDrawer?.type === 'retro'
		? `retro-${milestoneId}`
		: activeNoteModule
			? `module-${activeNoteModule.id}`
			: activeNoteTask
				? `task-${activeNoteTask.id}`
				: null}
	kicker={activeDrawer?.type === 'retro'
		? 'Retrospective Note'
		: activeNoteTask
			? 'Task Note'
			: 'Module Note'}
	title={activeDrawer?.type === 'retro'
		? (goalsStore.milestoneDraft?.title || 'Untitled Milestone')
		: activeNoteTask
			? (activeNoteTask.title || 'Untitled Task')
			: (activeNoteModule?.title || 'Untitled Module')}
	content={activeDrawer?.type === 'retro'
		? (goalsStore.milestoneDraft?.retrospective_note ?? null)
		: activeNoteTask
			? activeNoteTask.acceptance_note
			: (activeNoteModule?.description ?? null)}
	ariaLabel={activeDrawer?.type === 'retro'
		? 'Retrospective Note Editor'
		: activeNoteTask
			? 'Task Note Editor'
			: 'Module Note Editor'}
	onClose={() => (activeDrawer = null)}
	onChange={(markdown) => {
		if (activeDrawer?.type === 'retro' && goalsStore.milestoneDraft) {
			goalsStore.milestoneDraft.retrospective_note = markdown;
		} else if (activeNoteTask) {
			activeNoteTask.acceptance_note = markdown;
		} else if (activeNoteModule) {
			activeNoteModule.description = markdown;
		}
	}}
/>

<TaskDetailDrawer
	open={activeDetailTask !== null}
	task={activeDetailTask}
	{goalId}
	projectKey={goalsStore.goalDraft?.id === goalId ? goalsStore.goalDraft.project_key : null}
	onClose={() => (activeDrawer = null)}
/>
