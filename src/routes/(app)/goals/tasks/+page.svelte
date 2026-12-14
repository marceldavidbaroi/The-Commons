<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { goalsStore } from '$lib/state/goals.svelte';
	import {
		GOAL_TASK_PRIORITIES,
		GOAL_TASK_TAGS,
		type GoalTask,
		type GoalTaskPriority,
		type GoalTaskSource,
		type GoalTaskStatus,
		type GoalTaskTag,
		type GoalTasksFilter,
		type GoalTasksSort,
		type GoalTasksSummary,
		type GoalTaskWithContext
	} from '$lib/types/goals';
	import LoadMoreButton from '$lib/components/tasks/table/LoadMoreButton.svelte';
	import EmptyState from '$lib/components/tasks/table/EmptyState.svelte';
	import TaskDetailDrawer from '$lib/components/goals/TaskDetailDrawer.svelte';
	import GoalTasksSummaryDrawer from '$lib/components/goals/GoalTasksSummaryDrawer.svelte';
	import CreateGoalTaskDialog from '$lib/components/goals/CreateGoalTaskDialog.svelte';
	import { buildTaskAiPrompt, buildTaskCommonsPrompt } from '$lib/utils/goal-prompts';
	import {
		fetchGoalTasksSummary,
		type CreateGoalTaskDirectInput
	} from '$lib/services/goals-service';

	const ALL_STATUSES: GoalTaskStatus[] = ['todo', 'in_progress', 'done', 'cut'];

	let searchText = $state('');
	let statusDropdownOpen = $state(false);
	let createOpen = $state(false);
	let creating = $state(false);
	let errorMsg = $state<string | null>(null);

	let activeTask = $state<GoalTaskWithContext | null>(null);
	let drawerTaskDraft = $state<GoalTask | null>(null);
	let copiedTaskId = $state<number | null>(null);
	let copiedIdTaskId = $state<number | null>(null);

	let summaryOpen = $state(false);
	let summaryLoading = $state(false);
	let summaryError = $state<string | null>(null);
	let summaryData = $state<GoalTasksSummary | null>(null);

	const taskList = $derived(goalsStore.allGoalTasks);
	const filters = $derived(taskList.filters);

	const selectedGoalId = $derived(
		filters.goalIds && filters.goalIds.length === 1 ? filters.goalIds[0] : null
	);
	const selectedMilestoneId = $derived(
		filters.milestoneIds && filters.milestoneIds.length === 1 ? filters.milestoneIds[0] : null
	);
	const selectedModuleId = $derived(
		filters.moduleIds && filters.moduleIds.length === 1 ? filters.moduleIds[0] : null
	);
	const selectedTag = $derived(
		filters.tags && filters.tags.length === 1 ? filters.tags[0] : ''
	);
	const selectedPriority = $derived(
		filters.priorities && filters.priorities.length === 1 ? filters.priorities[0] : ''
	);
	const selectedStatuses = $derived<GoalTaskStatus[]>(filters.statuses ?? ['todo', 'in_progress']);

	const filteredMilestoneOptions = $derived(
		selectedGoalId
			? taskList.filterOptions.milestones.filter((m) => m.goal_id === selectedGoalId)
			: taskList.filterOptions.milestones
	);

	const filteredModuleOptions = $derived.by(() => {
		if (selectedMilestoneId) {
			return taskList.filterOptions.modules.filter((m) => m.milestone_id === selectedMilestoneId);
		}
		if (selectedGoalId) {
			const msIds = new Set(filteredMilestoneOptions.map((m) => m.id));
			return taskList.filterOptions.modules.filter((m) => msIds.has(m.milestone_id));
		}
		return taskList.filterOptions.modules;
	});

	const isFiltered = $derived(
		Boolean(filters.q?.trim()) ||
			Boolean(filters.goalIds?.length) ||
			Boolean(filters.milestoneIds?.length) ||
			Boolean(filters.moduleIds?.length) ||
			Boolean(filters.tags?.length) ||
			Boolean(filters.priorities?.length) ||
			Boolean(filters.source) ||
			selectedStatuses.length !== 2 ||
			!selectedStatuses.includes('todo') ||
			!selectedStatuses.includes('in_progress')
	);

	const showGoalBadge = $derived(!selectedGoalId);

	const summaryFilterLabels = $derived.by(() => {
		const labels: string[] = [];
		if (filters.q?.trim()) labels.push(`Search: "${filters.q.trim()}"`);
		if (selectedGoalId) {
			const g = taskList.filterOptions.goals.find((x) => x.id === selectedGoalId);
			if (g) labels.push(`Goal: ${g.title}`);
		}
		if (selectedMilestoneId) {
			const m = taskList.filterOptions.milestones.find((x) => x.id === selectedMilestoneId);
			if (m) labels.push(`Milestone: ${m.title}`);
		}
		if (selectedModuleId) {
			const mod = taskList.filterOptions.modules.find((x) => x.id === selectedModuleId);
			if (mod) labels.push(`Module: ${mod.title}`);
		}
		if (selectedTag) labels.push(`Tag: ${selectedTag}`);
		if (selectedPriority) labels.push(`Priority: ${selectedPriority}`);
		if (filters.source) labels.push(`Source: ${filters.source.toUpperCase()}`);
		labels.push(`Status: ${selectedStatuses.map(formatStatusLabel).join(', ')}`);
		return labels;
	});

	const VALID_SORTS: GoalTasksSort[] = ['newest', 'due_date', 'updated'];
	const DEFAULT_STATUSES: GoalTaskStatus[] = ['todo', 'in_progress'];

	function parsePositiveInt(raw: string | null): number | null {
		return raw && /^\d+$/.test(raw) ? Number(raw) : null;
	}

	function parseFiltersFromUrl(sp: URLSearchParams): {
		filters: GoalTasksFilter;
		sort: GoalTasksSort;
	} {
		const q = sp.get('q')?.trim() ?? '';
		const goalId = parsePositiveInt(sp.get('goal_id'));
		const milestoneId = parsePositiveInt(sp.get('milestone_id'));
		const moduleId = parsePositiveInt(sp.get('module_id'));

		const rawStatus = sp.get('status');
		const parsedStatuses = rawStatus
			? (rawStatus
					.split(',')
					.map((s) => s.trim())
					.filter((s): s is GoalTaskStatus => ALL_STATUSES.includes(s as GoalTaskStatus)))
			: [];

		const rawTag = sp.get('tag');
		const validTag =
			rawTag && GOAL_TASK_TAGS.includes(rawTag as GoalTaskTag) ? (rawTag as GoalTaskTag) : null;

		const rawPriority = sp.get('priority');
		const validPriority =
			rawPriority && GOAL_TASK_PRIORITIES.includes(rawPriority as GoalTaskPriority)
				? (rawPriority as GoalTaskPriority)
				: null;

		const rawSource = sp.get('source');
		const validSource: GoalTaskSource | null =
			rawSource === 'web' || rawSource === 'api' ? rawSource : null;

		const rawSort = sp.get('sort') as GoalTasksSort | null;
		const sort: GoalTasksSort =
			rawSort && VALID_SORTS.includes(rawSort) ? rawSort : 'newest';

		return {
			sort,
			filters: {
				...(q ? { q } : {}),
				...(goalId ? { goalIds: [goalId] } : {}),
				...(milestoneId ? { milestoneIds: [milestoneId] } : {}),
				...(moduleId ? { moduleIds: [moduleId] } : {}),
				statuses: parsedStatuses.length > 0 ? parsedStatuses : [...DEFAULT_STATUSES],
				...(validTag ? { tags: [validTag] } : {}),
				...(validPriority ? { priorities: [validPriority] } : {}),
				...(validSource ? { source: validSource } : {})
			}
		};
	}

	function syncFiltersToUrl() {
		const f = goalsStore.allGoalTasks.filters;
		const sort = goalsStore.allGoalTasks.sort;
		const sp = new URLSearchParams();

		if (f.q?.trim()) sp.set('q', f.q.trim());
		if (sort !== 'newest') sp.set('sort', sort);
		if (f.goalIds?.length === 1) sp.set('goal_id', String(f.goalIds[0]));
		if (f.milestoneIds?.length === 1) sp.set('milestone_id', String(f.milestoneIds[0]));
		if (f.moduleIds?.length === 1) sp.set('module_id', String(f.moduleIds[0]));

		const statuses = f.statuses ?? DEFAULT_STATUSES;
		const isDefaultStatuses =
			statuses.length === 2 &&
			statuses.includes('todo') &&
			statuses.includes('in_progress');
		if (!isDefaultStatuses) {
			sp.set('status', statuses.join(','));
		}

		if (f.tags?.length === 1) sp.set('tag', f.tags[0]);
		if (f.priorities?.length === 1) sp.set('priority', f.priorities[0]);
		if (f.source) sp.set('source', f.source);

		const qs = sp.toString();
		const target = qs ? `/goals/tasks?${qs}` : '/goals/tasks';
		void goto(target, { replaceState: true, keepFocus: true, noScroll: true });
	}

	onMount(async () => {
		const { filters: initialFilters, sort: initialSort } = parseFiltersFromUrl(
			$page.url.searchParams
		);
		searchText = initialFilters.q ?? '';
		goalsStore.allGoalTasks.sort = initialSort;
		goalsStore.allGoalTasks.filters = initialFilters;

		try {
			await goalsStore.loadAllGoalTasksOptions();
			await goalsStore.loadAllGoalTasks(true);
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to load goal tasks';
		}
	});

	function handleSearchInput(val: string) {
		searchText = val;
		goalsStore.setGoalTasksFilters({ q: val }, 250);
		syncFiltersToUrl();
	}

	function handleSortChange(sort: GoalTasksSort) {
		goalsStore.setGoalTasksSort(sort);
		syncFiltersToUrl();
	}

	function handleGoalChange(raw: string) {
		const goalId = raw ? Number(raw) : null;
		goalsStore.setGoalTasksFilters({
			goalIds: goalId ? [goalId] : undefined,
			milestoneIds: undefined,
			moduleIds: undefined
		});
		syncFiltersToUrl();
	}

	function handleMilestoneChange(raw: string) {
		const msId = raw ? Number(raw) : null;
		goalsStore.setGoalTasksFilters({
			milestoneIds: msId ? [msId] : undefined,
			moduleIds: undefined
		});
		syncFiltersToUrl();
	}

	function handleModuleChange(raw: string) {
		const modId = raw ? Number(raw) : null;
		goalsStore.setGoalTasksFilters({
			moduleIds: modId ? [modId] : undefined
		});
		syncFiltersToUrl();
	}

	function toggleStatusFilter(st: GoalTaskStatus) {
		const exists = selectedStatuses.includes(st);
		const next: GoalTaskStatus[] = exists
			? selectedStatuses.filter((s) => s !== st)
			: [...selectedStatuses, st];
		if (next.length === 0) return;
		goalsStore.setGoalTasksFilters({ statuses: next });
		syncFiltersToUrl();
	}

	function handleTagChange(raw: string) {
		goalsStore.setGoalTasksFilters({
			tags: raw ? [raw as GoalTaskTag] : undefined
		});
		syncFiltersToUrl();
	}

	function handlePriorityChange(raw: string) {
		goalsStore.setGoalTasksFilters({
			priorities: raw ? [raw as GoalTaskPriority] : undefined
		});
		syncFiltersToUrl();
	}

	function handleSourceChange(raw: string) {
		goalsStore.setGoalTasksFilters({
			source: raw ? (raw as GoalTaskSource) : null
		});
		syncFiltersToUrl();
	}

	function handleClearFilters() {
		searchText = '';
		statusDropdownOpen = false;
		goalsStore.allGoalTasks.sort = 'newest';
		goalsStore.resetGoalTasksFilters();
		syncFiltersToUrl();
	}

	function openTaskDrawer(task: GoalTaskWithContext) {
		activeTask = task;
		drawerTaskDraft = structuredClone($state.snapshot(task));
	}

	function closeTaskDrawer() {
		activeTask = null;
		drawerTaskDraft = null;
	}

	async function handleQuickStatusChange(task: GoalTaskWithContext, nextStatus: GoalTaskStatus) {
		try {
			errorMsg = null;
			await goalsStore.updateGoalTaskInList(task.id, { status: nextStatus });
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to update task status';
		}
	}

	async function handleQuickPriorityChange(
		task: GoalTaskWithContext,
		nextPriority: GoalTaskPriority
	) {
		try {
			errorMsg = null;
			await goalsStore.updateGoalTaskInList(task.id, { priority: nextPriority });
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to update task priority';
		}
	}

	async function handleDrawerSave(updatedDraft: GoalTask) {
		try {
			errorMsg = null;
			await goalsStore.updateGoalTaskInList(updatedDraft.id, {
				title: updatedDraft.title.trim() || 'Untitled Task',
				status: updatedDraft.status,
				tag: updatedDraft.tag,
				priority: updatedDraft.priority,
				estimated_minutes: updatedDraft.estimated_minutes,
				actual_minutes: updatedDraft.actual_minutes,
				due_date: updatedDraft.due_date,
				description: updatedDraft.description ?? null,
				acceptance_note: updatedDraft.acceptance_note ?? null
			});
			closeTaskDrawer();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to save task';
		}
	}

	async function handleDrawerDelete(taskId: number) {
		try {
			errorMsg = null;
			await goalsStore.deleteGoalTaskInList(taskId);
			closeTaskDrawer();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to delete task';
		}
	}

	async function loadSummary() {
		summaryLoading = true;
		summaryError = null;
		try {
			await goalsStore.loadAllGoalTasksOptions();
			summaryData = await fetchGoalTasksSummary(filters, taskList.filterOptions.goals);
		} catch (err) {
			summaryError = err instanceof Error ? err.message : 'Failed to load task summary';
		} finally {
			summaryLoading = false;
		}
	}

	function openSummaryDrawer() {
		summaryOpen = true;
		void loadSummary();
	}

	function handleSelectGoalFromSummary(goalId: number) {
		handleGoalChange(String(goalId));
		void loadSummary();
	}

	async function handleReload() {
		if (taskList.loading) return;
		errorMsg = null;
		try {
			await Promise.all([
				goalsStore.loadAllGoalTasksOptions(true),
				goalsStore.loadAllGoalTasks(true)
			]);
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to reload goal tasks';
		}
	}

	async function handleCreateTask(input: CreateGoalTaskDirectInput) {
		creating = true;
		errorMsg = null;
		try {
			await goalsStore.createGoalTaskInList(input);
			createOpen = false;
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to create task';
		} finally {
			creating = false;
		}
	}

	function formatStatusLabel(st: GoalTaskStatus): string {
		return st.replace('_', ' ');
	}

	async function handleCopyTaskId(taskId: number) {
		await navigator.clipboard.writeText(buildTaskCommonsPrompt(taskId));
		copiedIdTaskId = taskId;
		setTimeout(() => {
			if (copiedIdTaskId === taskId) copiedIdTaskId = null;
		}, 2000);
	}

	async function handleCopyTaskPrompt(task: GoalTaskWithContext) {
		const prompt = buildTaskAiPrompt({
			task,
			goalId: task.goal.id,
			projectKey: task.goal.project_key,
			goalTitle: task.goal.title,
			milestoneTitle: task.milestone.title,
			moduleTitle: task.module.title
		});
		await navigator.clipboard.writeText(prompt);
		copiedTaskId = task.id;
		setTimeout(() => {
			if (copiedTaskId === task.id) copiedTaskId = null;
		}, 2000);
	}
</script>

<svelte:head>
	<title>Goal Tasks — The Commons</title>
</svelte:head>

<div class="tasks-container">
	<!-- Tier 1: Header & Primary Action -->
	<div class="tasks-header">
		<div class="tasks-header-left">
			<a
				href={selectedGoalId ? `/goal/${selectedGoalId}` : '/goals'}
				class="goals-back-link"
				style="margin-right: 0.25rem;"
			>
				← {selectedGoalId ? 'Goal' : 'Goals'}
			</a>
			<h1 class="tasks-title">Task List</h1>
			<span class="tasks-badge">
				{taskList.items.length}{taskList.hasMore ? '+' : ''}
			</span>
		</div>

		<div class="tasks-header-actions">
			<button
				type="button"
				onclick={openSummaryDrawer}
				class="tasks-btn tasks-btn-ghost"
				style="border: 1px solid var(--border-subtle);"
				title="View filtered task summary"
			>
				Summary
			</button>
			<button
				type="button"
				onclick={handleReload}
				disabled={taskList.loading}
				class="tasks-btn tasks-btn-ghost"
				style="border: 1px solid var(--border-subtle);"
				title="Reload task list"
			>
				{taskList.loading ? 'Reloading...' : 'Reload'}
			</button>
			<button
				type="button"
				onclick={() => (createOpen = true)}
				class="tasks-btn tasks-btn-primary"
			>
				+ New Task
			</button>
		</div>
	</div>

	<!-- Tier 2: Unified Interactive Filter Toolbar -->
	<div class="tasks-toolbar" style="padding: 0.5rem 0; flex-wrap: wrap; gap: 0.5rem;">
		<input
			type="search"
			value={searchText}
			oninput={(e) => handleSearchInput(e.currentTarget.value)}
			placeholder="Search tasks..."
			aria-label="Search goal tasks"
			class="tasks-input"
			style="width: 180px; padding: 0.25rem 0.5rem; font-size: 0.8125rem;"
		/>

		<select
			aria-label="Sort tasks"
			value={taskList.sort}
			onchange={(e) => handleSortChange(e.currentTarget.value as GoalTasksSort)}
			class="tasks-input"
			style="width: auto; padding: 0.25rem 0.5rem; font-size: 0.8125rem;"
		>
			<option value="newest">Sort: Newest</option>
			<option value="due_date">Sort: Due date</option>
			<option value="updated">Sort: Updated</option>
		</select>

		<select
			aria-label="Filter by goal"
			value={selectedGoalId ? String(selectedGoalId) : ''}
			onchange={(e) => handleGoalChange(e.currentTarget.value)}
			class="tasks-input"
			style="width: auto; max-width: 160px; padding: 0.25rem 0.5rem; font-size: 0.8125rem;"
		>
			<option value="">All Goals</option>
			{#each taskList.filterOptions.goals as g (g.id)}
				<option value={String(g.id)}>{g.title}</option>
			{/each}
		</select>

		<select
			aria-label="Filter by milestone"
			value={selectedMilestoneId ? String(selectedMilestoneId) : ''}
			onchange={(e) => handleMilestoneChange(e.currentTarget.value)}
			class="tasks-input"
			style="width: auto; max-width: 160px; padding: 0.25rem 0.5rem; font-size: 0.8125rem;"
		>
			<option value="">All Milestones</option>
			{#each filteredMilestoneOptions as ms (ms.id)}
				<option value={String(ms.id)}>{ms.title}</option>
			{/each}
		</select>

		<select
			aria-label="Filter by module"
			value={selectedModuleId ? String(selectedModuleId) : ''}
			onchange={(e) => handleModuleChange(e.currentTarget.value)}
			class="tasks-input"
			style="width: auto; max-width: 150px; padding: 0.25rem 0.5rem; font-size: 0.8125rem;"
		>
			<option value="">All Modules</option>
			{#each filteredModuleOptions as mod (mod.id)}
				<option value={String(mod.id)}>{mod.title}</option>
			{/each}
		</select>

		<div style="position: relative;">
			<button
				type="button"
				onclick={() => (statusDropdownOpen = !statusDropdownOpen)}
				class="tasks-btn tasks-btn-ghost"
				style="padding: 0.25rem 0.5rem; font-size: 0.8125rem; border: 1px solid var(--border-subtle);"
			>
				Status ({selectedStatuses.length})
			</button>
			{#if statusDropdownOpen}
				<div
					style="position: absolute; top: 100%; left: 0; z-index: 30; margin-top: 4px; min-width: 150px; background: var(--bg-surface, #fff); border: 1px solid var(--border-subtle); border-radius: 6px; padding: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.08);"
				>
					{#each ALL_STATUSES as st}
						<label
							style="display: flex; align-items: center; gap: 6px; padding: 4px 6px; font-size: 0.8125rem; cursor: pointer;"
						>
							<input
								type="checkbox"
								checked={selectedStatuses.includes(st)}
								onchange={() => toggleStatusFilter(st)}
							/>
							<span style="text-transform: capitalize;">{formatStatusLabel(st)}</span>
						</label>
					{/each}
				</div>
			{/if}
		</div>

		<select
			aria-label="Filter by tag"
			value={selectedTag}
			onchange={(e) => handleTagChange(e.currentTarget.value)}
			class="tasks-input"
			style="width: auto; padding: 0.25rem 0.5rem; font-size: 0.8125rem;"
		>
			<option value="">All Tags</option>
			{#each GOAL_TASK_TAGS as tg}
				<option value={tg}>{tg}</option>
			{/each}
		</select>

		<select
			aria-label="Filter by priority"
			value={selectedPriority}
			onchange={(e) => handlePriorityChange(e.currentTarget.value)}
			class="tasks-input"
			style="width: auto; padding: 0.25rem 0.5rem; font-size: 0.8125rem;"
		>
			<option value="">All Priorities</option>
			{#each GOAL_TASK_PRIORITIES as pr}
				<option value={pr}>{pr}</option>
			{/each}
		</select>

		<select
			aria-label="Filter by source"
			value={filters.source ?? ''}
			onchange={(e) => handleSourceChange(e.currentTarget.value)}
			class="tasks-input"
			style="width: auto; padding: 0.25rem 0.5rem; font-size: 0.8125rem;"
		>
			<option value="">All Sources</option>
			<option value="web">Web</option>
			<option value="api">API</option>
		</select>

		{#if isFiltered}
			<button
				type="button"
				onclick={handleClearFilters}
				class="tasks-btn tasks-btn-ghost"
				style="padding: 0.25rem 0.5rem; font-size: 0.8125rem;"
			>
				Clear
			</button>
		{/if}
	</div>

	{#if errorMsg}
		<div class="goals-error" style="margin-bottom: 12px;">{errorMsg}</div>
	{/if}

	<!-- Task Table -->
	{#if taskList.loading && !taskList.initialized}
		<p class="goals-muted" style="padding: 1.5rem 0;">Loading tasks...</p>
	{:else if taskList.items.length === 0}
		<EmptyState
			{isFiltered}
			onClearFilters={handleClearFilters}
			onCreate={() => (createOpen = true)}
			createLabel="+ New Task"
			emptyTitle="No goal tasks yet"
			emptyDescription="Create your first goal task to get started."
		/>
	{:else}
		<div class="tasks-table" role="list">
			{#each taskList.items as task (task.id)}
				<div
					class="tasks-table-row"
					role="listitem"
					style="flex-direction: column; align-items: stretch; gap: 0.25rem; padding-top: 0.5rem; padding-bottom: 0.5rem;"
				>
					<div style="display: flex; align-items: center; gap: 0.5rem; min-width: 0;">
						<select
							aria-label={`Status for ${task.title}`}
							value={task.status}
							onchange={(e) =>
								handleQuickStatusChange(task, e.currentTarget.value as GoalTaskStatus)}
							class="goals-select-auto goals-pill-select goals-pill-select--status-{task.status}"
							style="flex-shrink: 0; padding: 2px 6px; font-size: 0.72rem; line-height: 1.25; height: 22px; border-radius: 4px;"
						>
							{#each ALL_STATUSES as st}
								<option value={st}>{formatStatusLabel(st)}</option>
							{/each}
						</select>

						<span
							class="goals-pill-select goals-pill-select--tag-{task.tag ?? 'feature'}"
							style="flex-shrink: 0; padding: 2px 6px; font-size: 0.72rem; line-height: 1.25; border-radius: 4px;"
						>
							{task.tag ?? 'feature'}
						</span>

						<select
							aria-label={`Priority for ${task.title}`}
							value={task.priority ?? 'medium'}
							onchange={(e) =>
								handleQuickPriorityChange(task, e.currentTarget.value as GoalTaskPriority)}
							class="goals-select-auto goals-pill-select goals-pill-select--priority-{task.priority ?? 'medium'}"
							style="flex-shrink: 0; padding: 2px 6px; font-size: 0.72rem; line-height: 1.25; height: 22px; border-radius: 4px;"
						>
							{#each GOAL_TASK_PRIORITIES as pr}
								<option value={pr}>{pr}</option>
							{/each}
						</select>

						<button
							type="button"
							onclick={() => openTaskDrawer(task)}
							style="background: none; border: none; padding: 0; text-align: left; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; color: var(--text-primary); font-size: inherit; flex: 1; min-width: 0;"
						>
							<span
								style="color: var(--text-muted); font-family: var(--font-mono, monospace); font-size: 0.85em; font-weight: 400; margin-right: 0.35rem;"
							>#{task.id}</span>{task.title}
						</button>

						<div
							style="display: flex; align-items: center; gap: 0.45rem; flex-shrink: 0; font-size: 0.75rem; color: var(--text-muted); white-space: nowrap;"
						>
							{#if task.source === 'api'}
								<span
									style="font-size: 0.68rem; font-weight: 600; letter-spacing: 0.03em; padding: 1px 5px; border-radius: 3px; border: 1px solid var(--border-subtle);"
								>
									API
								</span>
							{/if}
							<span>{task.estimated_minutes}m{task.due_date ? ` · ${task.due_date}` : ''}</span>
							<button
								type="button"
								onclick={() => handleCopyTaskId(task.id)}
								class="tasks-btn tasks-btn-ghost"
								style="padding: 2px 6px; font-size: 0.72rem; line-height: 1.25; height: 22px; border: 1px solid var(--border-subtle);"
								title={`Copy .commons prompt for Task #${task.id}`}
								aria-label={`Copy .commons prompt for Task #${task.id}`}
							>
								{copiedIdTaskId === task.id ? 'Copied!' : 'Copy ID'}
							</button>
							<button
								type="button"
								onclick={() => handleCopyTaskPrompt(task)}
								class="tasks-btn tasks-btn-ghost"
								style="padding: 2px 6px; font-size: 0.72rem; line-height: 1.25; height: 22px; border: 1px solid var(--border-subtle);"
								title="Copy AI prompt for this task"
							>
								{copiedTaskId === task.id ? 'Copied!' : 'Copy Prompt'}
							</button>
						</div>
					</div>

					<div
						style="display: flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; color: var(--text-muted); min-width: 0; overflow: hidden;"
					>
						{#if showGoalBadge}
							<a
								href={`/goal/${task.goal.id}`}
								style="color: var(--text-secondary); text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 200px;"
								title={`Goal: ${task.goal.title}`}
							>
								{task.goal.title}
							</a>
							<span style="opacity: 0.5;" aria-hidden="true">/</span>
						{/if}

						<a
							href={`/goal/${task.goal.id}/milestone/${task.milestone.id}`}
							style="color: var(--text-secondary); text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 240px;"
							title={`Milestone: ${task.milestone.title}`}
						>
							{task.milestone.title}
						</a>

						<span style="opacity: 0.5;" aria-hidden="true">/</span>

						<span
							style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 240px;"
							title={`Module: ${task.module.title}`}
						>
							{task.module.title}
						</span>
					</div>
				</div>
			{/each}

			{#if taskList.hasMore}
				<LoadMoreButton
					isLoading={taskList.loadingMore}
					onClick={() => goalsStore.loadAllGoalTasks(false)}
				/>
			{/if}
		</div>
	{/if}
</div>

<CreateGoalTaskDialog
	open={createOpen}
	{creating}
	options={taskList.filterOptions}
	initialGoalId={selectedGoalId}
	initialMilestoneId={selectedMilestoneId}
	initialModuleId={selectedModuleId}
	onCreate={handleCreateTask}
	onClose={() => (createOpen = false)}
/>

<TaskDetailDrawer
	open={activeTask !== null && drawerTaskDraft !== null}
	task={drawerTaskDraft}
	goalId={activeTask?.goal.id ?? 0}
	projectKey={activeTask?.goal.project_key ?? null}
	onClose={closeTaskDrawer}
	onSave={handleDrawerSave}
	onDelete={handleDrawerDelete}
/>

<GoalTasksSummaryDrawer
	open={summaryOpen}
	loading={summaryLoading}
	error={summaryError}
	summary={summaryData}
	{filters}
	filterLabels={summaryFilterLabels}
	onClose={() => (summaryOpen = false)}
	onSelectGoal={handleSelectGoalFromSummary}
/>
