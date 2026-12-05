<script lang="ts">
	import { onMount } from 'svelte';
	import WidgetContainer from './WidgetContainer.svelte';
	import PriorityFlag from '$lib/components/tasks/shared/PriorityFlag.svelte';
	import StatusPill from '$lib/components/tasks/shared/StatusPill.svelte';
	import { tasksStore } from '$lib/state/tasks.svelte';
	import * as tasksService from '$lib/services/tasks-service';
	import type { WidgetTaskItem } from '$lib/services/tasks-service';
	import type { TaskPriority, TaskStatus } from '$lib/types/tasks';
	import type { TaskReminderWidgetConfig } from '$lib/types/auth';
	import { getDueDateBounds, toLocalDateStr } from '$lib/state/home-widgets.svelte';

	interface Props {
		config: TaskReminderWidgetConfig;
		onUpdateConfig: (partial: Partial<TaskReminderWidgetConfig>) => void;
		onRemove?: () => void;
	}

	let { config, onUpdateConfig, onRemove }: Props = $props();

	let tasks = $state<WidgetTaskItem[]>([]);
	let isLoading = $state(true);
	let loadToken = 0;

	const bounds = $derived(getDueDateBounds(config.dueRange));

	const pinnedList = $derived(
		config.pinnedListId !== null
			? tasksStore.lists.find((l) => l.id === config.pinnedListId) ?? null
			: null
	);

	function getDescendantIds(rootId: number): number[] {
		const byParent = new Map<number, number[]>();
		for (const l of tasksStore.lists) {
			if (l.parent_list_id !== null) {
				const arr = byParent.get(l.parent_list_id) ?? [];
				arr.push(l.id);
				byParent.set(l.parent_list_id, arr);
			}
		}
		const result = [rootId];
		for (let i = 0; i < result.length; i++) {
			const children = byParent.get(result[i]);
			if (children) result.push(...children);
		}
		return result;
	}

	async function loadTasks() {
		const token = ++loadToken;
		isLoading = true;
		try {
			if (tasksStore.lists.length === 0) {
				await tasksStore.loadLists();
			}
			const listIds =
				config.pinnedListId !== null ? getDescendantIds(config.pinnedListId) : undefined;

			const items = await tasksService.fetchWidgetTasks({
				startDate: bounds.startDate,
				endDate: bounds.endDate,
				listIds,
				includeOverdue: config.includeOverdue,
				limit: 20
			});

			if (token === loadToken) {
				tasks = items;
			}
		} catch (err) {
			console.error('Failed to load widget tasks:', err);
		} finally {
			if (token === loadToken) {
				isLoading = false;
			}
		}
	}

	onMount(() => {
		loadTasks();
	});

	function handleListChange(e: Event) {
		const val = (e.currentTarget as HTMLSelectElement).value;
		const pinnedListId = val === '' ? null : Number(val);
		onUpdateConfig({ pinnedListId });
		queueMicrotask(loadTasks);
	}

	function handleRangeChange(dueRange: 'week' | 'month') {
		if (config.dueRange === dueRange) return;
		onUpdateConfig({ dueRange });
		queueMicrotask(loadTasks);
	}

	function handleToggleOverdue() {
		onUpdateConfig({ includeOverdue: !config.includeOverdue });
		queueMicrotask(loadTasks);
	}

	async function handleStatusChange(taskId: number, status: TaskStatus) {
		if (status === 'done' || status === 'cancelled') {
			tasks = tasks.filter((t) => t.id !== taskId);
		} else {
			tasks = tasks.map((t) => (t.id === taskId ? { ...t, status } : t));
		}
		await tasksService.updateTaskStatus(taskId, status);
	}

	async function handlePriorityChange(taskId: number, priority: TaskPriority) {
		tasks = tasks.map((t) => (t.id === taskId ? { ...t, priority } : t));
		await tasksService.updateTaskPriority(taskId, priority);
	}

	function formatDueBadge(dueDate: string): { label: string; tone: 'overdue' | 'today' | 'upcoming' } {
		const dateOnly = dueDate.slice(0, 10);
		const todayStr = bounds.todayStr;
		const tomorrow = new Date();
		tomorrow.setDate(tomorrow.getDate() + 1);
		const tomorrowStr = toLocalDateStr(tomorrow);

		if (dateOnly < todayStr) {
			const parsed = new Date(`${dateOnly}T00:00:00`);
			const short = parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
			return { label: `Overdue · ${short}`, tone: 'overdue' };
		}
		if (dateOnly === todayStr) {
			return { label: 'Today', tone: 'today' };
		}
		if (dateOnly === tomorrowStr) {
			return { label: 'Tomorrow', tone: 'upcoming' };
		}
		const parsed = new Date(`${dateOnly}T00:00:00`);
		return {
			label: parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
			tone: 'upcoming'
		};
	}

	const boardHref = $derived(
		pinnedList ? `/tasks/lists/${pinnedList.id}` : '/tasks'
	);
</script>

<WidgetContainer
	title={pinnedList ? `Tasks · ${pinnedList.name}` : 'Task Reminders'}
	subtitle="{bounds.rangeLabel} · {tasks.length}"
	{onRemove}
>
	{#snippet headerActions()}
		<div class="pin-select-wrap" title="Pin a task board">
			<svg class="pin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M12 17v5m-5-9l1.5-6h7L17 13H7z" />
			</svg>
			<select
				class="pin-select"
				value={config.pinnedListId === null ? '' : String(config.pinnedListId)}
				onchange={handleListChange}
				aria-label="Pin task board"
			>
				<option value="">All Boards</option>
				{#each tasksStore.lists as list (list.id)}
					<option value={String(list.id)}>{list.name}</option>
				{/each}
			</select>
		</div>

		<div class="range-toggle" role="group" aria-label="Filter by due date range">
			<button
				type="button"
				class="range-btn {config.dueRange === 'week' ? 'active' : ''}"
				onclick={() => handleRangeChange('week')}
			>
				Week
			</button>
			<button
				type="button"
				class="range-btn {config.dueRange === 'month' ? 'active' : ''}"
				onclick={() => handleRangeChange('month')}
			>
				Month
			</button>
		</div>

		<button
			type="button"
			class="overdue-toggle {config.includeOverdue ? 'active' : ''}"
			onclick={handleToggleOverdue}
			title="Toggle overdue tasks"
		>
			Overdue
		</button>
	{/snippet}

	{#if isLoading}
		<div class="widget-skeleton" aria-busy="true" aria-label="Loading tasks">
			{#each Array(4) as _, i (i)}
				<div class="skeleton-row">
					<div class="skeleton-bar" style="width: {50 + (i % 3) * 15}%;"></div>
					<div class="skeleton-bar" style="width: 4.5rem;"></div>
				</div>
			{/each}
		</div>
	{:else if tasks.length === 0}
		<div class="widget-empty">
			<p>
				No tasks due this {config.dueRange}{pinnedList ? ` in ${pinnedList.name}` : ''}.
			</p>
			<a href={boardHref} class="widget-link">Open {pinnedList ? pinnedList.name : 'Tasks'} &rarr;</a>
		</div>
	{:else}
		<div class="task-rows" role="list">
			{#each tasks as task (task.id)}
				{@const due = formatDueBadge(task.due_date)}
				<div class="task-row" role="listitem">
					<div class="task-main">
						<PriorityFlag
							priority={task.priority}
							onChange={(p) => handlePriorityChange(task.id, p)}
						/>
						<a
							href={`/tasks/lists/${task.list_id}/tasks/${task.id}`}
							class="task-title"
						>
							{task.title}
						</a>
					</div>

					<div class="task-meta">
						<span class="due-badge due-{due.tone}">{due.label}</span>
						{#if config.pinnedListId === null}
							<a href={`/tasks/lists/${task.list_id}`} class="list-badge">
								{task.list_name}
							</a>
						{/if}
						<StatusPill
							status={task.status}
							onChange={(s) => handleStatusChange(task.id, s)}
						/>
					</div>
				</div>
			{/each}
		</div>

		<div class="widget-footer">
			<a href={boardHref} class="widget-link">View board &rarr;</a>
			<a href="/tasks/calendar" class="widget-link">Calendar &rarr;</a>
		</div>
	{/if}
</WidgetContainer>

<style>
	.pin-select-wrap {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		padding: 0 0.5rem;
		height: 26px;
		background-color: var(--bg-tertiary);
		border: 1px solid var(--border-subtle);
		border-radius: 0.375rem;
		color: var(--text-secondary);
	}

	.pin-icon {
		width: 12px;
		height: 12px;
		flex-shrink: 0;
	}

	.pin-select {
		background: transparent;
		border: none;
		color: var(--text-primary);
		font-size: 0.75rem;
		font-weight: 500;
		cursor: pointer;
		outline: none;
		max-width: 140px;
	}

	.range-toggle {
		display: inline-flex;
		background-color: var(--bg-tertiary);
		border: 1px solid var(--border-subtle);
		border-radius: 0.375rem;
		padding: 2px;
	}

	.range-btn {
		padding: 0.125rem 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		border: none;
		border-radius: 0.25rem;
		background: transparent;
		color: var(--text-secondary);
		cursor: pointer;
		transition: background-color 0.15s ease, color 0.15s ease;
	}

	.range-btn.active {
		background-color: var(--primary);
		color: #fff;
	}

	.overdue-toggle {
		height: 26px;
		padding: 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		border: 1px solid var(--border-subtle);
		border-radius: 0.375rem;
		background-color: transparent;
		color: var(--text-secondary);
		cursor: pointer;
		transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
	}

	.overdue-toggle.active {
		border-color: var(--border-focus);
		background-color: var(--bg-tertiary);
		color: var(--text-primary);
	}

	.task-rows {
		display: flex;
		flex-direction: column;
	}

	.task-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.45rem 0.25rem;
		border-bottom: 1px solid var(--border-subtle);
		min-height: 38px;
	}

	.task-row:last-child {
		border-bottom: none;
	}

	.task-main {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		flex: 1;
	}

	.task-title {
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--text-primary);
		text-decoration: none;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.task-title:hover {
		color: var(--primary);
	}

	.task-meta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-shrink: 0;
	}

	.due-badge {
		font-size: 0.7rem;
		font-weight: 500;
		padding: 0.125rem 0.45rem;
		border-radius: 9999px;
		white-space: nowrap;
	}

	.due-overdue {
		color: var(--danger);
		background-color: color-mix(in srgb, var(--danger) 12%, transparent);
	}

	.due-today {
		color: var(--warning);
		background-color: color-mix(in srgb, var(--warning) 14%, transparent);
	}

	.due-upcoming {
		color: var(--text-secondary);
		background-color: var(--bg-tertiary);
	}

	.list-badge {
		font-size: 0.7rem;
		color: var(--text-secondary);
		background-color: var(--bg-tertiary);
		padding: 0.125rem 0.45rem;
		border-radius: 0.25rem;
		text-decoration: none;
		max-width: 110px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.list-badge:hover {
		color: var(--text-primary);
	}

	.widget-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: 0.5rem;
		margin-top: 0.25rem;
		border-top: 1px solid var(--border-subtle);
	}

	.widget-link {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--primary);
		text-decoration: none;
	}

	.widget-link:hover {
		text-decoration: underline;
	}

	.widget-empty {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 1rem 0.25rem;
		font-size: 0.8125rem;
		color: var(--text-secondary);
	}

	.widget-empty p {
		margin: 0;
	}

	.widget-skeleton {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		padding: 0.5rem 0;
	}

	.skeleton-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: 28px;
	}

	.skeleton-bar {
		height: 0.75rem;
		border-radius: 0.25rem;
		background-color: var(--bg-tertiary);
	}

	@media (max-width: 640px) {
		.task-row {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.35rem;
		}

		.task-meta {
			width: 100%;
			justify-content: flex-end;
		}
	}
</style>
