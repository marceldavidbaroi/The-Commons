<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import type { GoalTasksFilter, GoalTasksSummary } from '$lib/types/goals';

	interface Props {
		open: boolean;
		loading: boolean;
		error: string | null;
		summary: GoalTasksSummary | null;
		filters: GoalTasksFilter;
		filterLabels: string[];
		onClose: () => void;
		onSelectGoal?: (goalId: number) => void;
	}

	let {
		open,
		loading,
		error,
		summary,
		filters,
		filterLabels,
		onClose,
		onSelectGoal
	}: Props = $props();

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && open) {
			onClose();
		}
	}

	function pct(count: number, total: number): number {
		if (total <= 0) return 0;
		return Math.round((count / total) * 100);
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="goals-drawer-backdrop"
		onclick={onClose}
		role="presentation"
		transition:fade={{ duration: 180, easing: cubicOut }}
	></div>

	<aside
		class="goals-drawer"
		style="width: min(460px, 100vw); max-width: 460px;"
		aria-label="Task List Summary"
		transition:fly={{ x: 460, duration: 220, easing: cubicOut }}
	>
		<div class="goals-drawer-header">
			<div class="goals-drawer-titles">
				<span class="goals-drawer-kicker">Filtered Overview</span>
				<h2 class="goals-drawer-title">Task Summary</h2>
			</div>
			<button type="button" onclick={onClose} class="goals-btn-secondary goals-btn-sm">
				Close
			</button>
		</div>

		<div
			class="goals-drawer-body"
			style="padding: 16px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 16px;"
		>
			{#if filterLabels.length > 0}
				<div style="display: flex; flex-wrap: wrap; gap: 6px;">
					{#each filterLabels as label}
						<span
							style="font-size: 0.72rem; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--border-subtle); color: var(--text-secondary); background: var(--bg-surface-alt, transparent);"
						>
							{label}
						</span>
					{/each}
				</div>
			{/if}

			{#if loading}
				<p class="goals-muted" style="padding: 12px 0;">Calculating summary...</p>
			{:else if error}
				<div class="goals-error">{error}</div>
			{:else if summary}
				<div
					style="padding: 14px 16px; border: 1px solid var(--border-subtle); border-radius: 8px; display: flex; align-items: baseline; justify-content: space-between;"
				>
					<div>
						<div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em;">
							Total Tasks
						</div>
						<div style="font-size: 1.75rem; font-weight: 700; color: var(--text-primary); line-height: 1.2; margin-top: 2px;">
							{summary.total}
						</div>
					</div>
					<div style="font-size: 0.8125rem; color: var(--text-muted);">
						across {summary.byDomain.length} {summary.byDomain.length === 1 ? 'domain' : 'domains'}
					</div>
				</div>

				<div>
					<div class="goals-field-label" style="margin-bottom: 8px;">By Status</div>
					<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;">
						{#each summary.byStatus as item (item.status)}
							<div
								style="display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border: 1px solid var(--border-subtle); border-radius: 6px;"
							>
								<span
									class="goals-pill-select goals-pill-select--status-{item.status}"
									style="padding: 2px 7px; font-size: 0.72rem; border-radius: 4px; text-transform: capitalize;"
								>
									{item.status.replace('_', ' ')}
								</span>
								<span style="font-weight: 600; font-size: 0.875rem; color: var(--text-primary);">
									{item.count}
								</span>
							</div>
						{/each}
					</div>
				</div>

				<div>
					<div class="goals-field-label" style="margin-bottom: 8px;">By Priority</div>
					{#if summary.byPriority.length === 0}
						<p class="goals-muted">No prioritized tasks match the current filters.</p>
					{:else}
						<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;">
							{#each summary.byPriority as item (item.priority)}
								<div
									style="display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border: 1px solid var(--border-subtle); border-radius: 6px;"
								>
									<span
										class="goals-pill-select goals-pill-select--priority-{item.priority}"
										style="padding: 2px 7px; font-size: 0.72rem; border-radius: 4px;"
									>
										{item.priority}
									</span>
									<span style="font-weight: 600; font-size: 0.875rem; color: var(--text-primary);">
										{item.count}
									</span>
								</div>
							{/each}
						</div>
					{/if}
				</div>

				<div>
					<div class="goals-field-label" style="margin-bottom: 8px;">By Tag</div>
					{#if summary.byTag.length === 0}
						<p class="goals-muted">No tagged tasks match the current filters.</p>
					{:else}
						<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;">
							{#each summary.byTag as item (item.tag)}
								<div
									style="display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border: 1px solid var(--border-subtle); border-radius: 6px;"
								>
									<span
										class="goals-pill-select goals-pill-select--tag-{item.tag}"
										style="padding: 2px 7px; font-size: 0.72rem; border-radius: 4px;"
									>
										{item.tag}
									</span>
									<span style="font-weight: 600; font-size: 0.875rem; color: var(--text-primary);">
										{item.count}
									</span>
								</div>
							{/each}
						</div>
					{/if}
				</div>

				<div>
					<div class="goals-field-label" style="margin-bottom: 8px;">By Domain (Goal)</div>
					{#if summary.byDomain.length === 0}
						<p class="goals-muted">No tasks match the current filters.</p>
					{:else}
						<div style="display: flex; flex-direction: column; gap: 8px;">
							{#each summary.byDomain as domain (domain.goalId)}
								{@const share = pct(domain.count, summary.total)}
								<div
									style="padding: 10px 12px; border: 1px solid var(--border-subtle); border-radius: 6px; display: flex; flex-direction: column; gap: 6px;"
								>
									<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
										{#if onSelectGoal && (!filters.goalIds || filters.goalIds.length !== 1)}
											<button
												type="button"
												onclick={() => onSelectGoal(domain.goalId)}
												style="background: none; border: none; padding: 0; text-align: left; cursor: pointer; font-weight: 500; font-size: 0.875rem; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
												title={`Filter by ${domain.title}`}
											>
												{domain.title}
											</button>
										{:else}
											<span
												style="font-weight: 500; font-size: 0.875rem; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
											>
												{domain.title}
											</span>
										{/if}
										<span style="font-size: 0.8125rem; font-weight: 600; color: var(--text-primary); white-space: nowrap;">
											{domain.count} <span style="font-weight: 400; color: var(--text-muted);">({share}%)</span>
										</span>
									</div>
									<div
										style="height: 4px; width: 100%; background: var(--border-subtle); border-radius: 999px; overflow: hidden;"
									>
										<div
											style="height: 100%; width: {share}%; background: var(--text-primary); border-radius: 999px;"
										></div>
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</aside>
{/if}
