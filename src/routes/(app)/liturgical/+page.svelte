<script lang="ts">
	import { getLiturgicalDay, parseIsoDate } from '$lib/liturgical/engine';
	import { FIXED_EVENTS } from '$lib/liturgical/data/fixed-events';
	import { LECTIONARY } from '$lib/liturgical/data/lectionary';
	import { getLocalTodayIso } from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';
	import DayDetailDrawer from './components/DayDetailDrawer.svelte';
	import LiturgicalMonthGrid from './components/LiturgicalMonthGrid.svelte';
	import LiturgicalTreeView, { type TreeFilter } from './components/LiturgicalTreeView.svelte';

	const todayIso = getLocalTodayIso();
	const todayParts = parseIsoDate(todayIso);

	let activeTab = $state<'calendar' | 'tree'>('calendar');
	let viewYear = $state(todayParts.year);
	let viewMonth = $state(todayParts.month);
	let treeFilter = $state<TreeFilter>('all');
	let selectedDay = $state<LiturgicalDay | null>(null);

	const MONTH_NAMES = [
		'January',
		'February',
		'March',
		'April',
		'May',
		'June',
		'July',
		'August',
		'September',
		'October',
		'November',
		'December'
	] as const;

	const headerCycleDay = $derived(
		getLiturgicalDay(`${viewYear}-${String(viewMonth).padStart(2, '0')}-15`, {
			fixedEvents: FIXED_EVENTS
		})
	);

	function prevMonth() {
		if (viewMonth === 1) {
			viewMonth = 12;
			viewYear -= 1;
		} else {
			viewMonth -= 1;
		}
	}

	function nextMonth() {
		if (viewMonth === 12) {
			viewMonth = 1;
			viewYear += 1;
		} else {
			viewMonth += 1;
		}
	}

	function jumpToToday() {
		viewYear = todayParts.year;
		viewMonth = todayParts.month;
		activeTab = 'calendar';
		selectedDay = getLiturgicalDay(todayIso, {
			fixedEvents: FIXED_EVENTS,
			lectionary: LECTIONARY
		});
	}
</script>

<svelte:head>
	<title>Liturgical Calendar | The Commons</title>
</svelte:head>

<div class="liturgical-page">
	<!-- Tier 1: Compact Header & Primary Action -->
	<header class="tier-header">
		<div class="header-left">
			<h1 class="page-title">Liturgical Calendar</h1>
			<span class="cycle-pill">
				Year {headerCycleDay.sundayCycle} &bull; Cycle {headerCycleDay.weekdayCycle}
			</span>
		</div>
		<div class="header-actions">
			<button type="button" class="today-btn" onclick={jumpToToday}>
				Today
			</button>
		</div>
	</header>

	<!-- Tier 2: Unified Single-Row Interactive Toolbar -->
	<div class="tier-toolbar">
		<div class="segmented-tabs" role="tablist" aria-label="Liturgical view mode">
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'calendar'}
				class="tab-btn"
				class:active={activeTab === 'calendar'}
				onclick={() => (activeTab = 'calendar')}
			>
				Calendar
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'tree'}
				class="tab-btn"
				class:active={activeTab === 'tree'}
				onclick={() => (activeTab = 'tree')}
			>
				Study Tree
			</button>
		</div>

		{#if activeTab === 'calendar'}
			<div class="month-nav">
				<button type="button" class="nav-arrow" aria-label="Previous month" onclick={prevMonth}>
					&lsaquo;
				</button>
				<span class="month-label">{MONTH_NAMES[viewMonth - 1]} {viewYear}</span>
				<button type="button" class="nav-arrow" aria-label="Next month" onclick={nextMonth}>
					&rsaquo;
				</button>
			</div>
		{:else}
			<div class="tree-filters" role="group" aria-label="Study tree filter">
				{#each [
					{ id: 'all', label: 'All' },
					{ id: 'terms', label: 'Terms' },
					{ id: 'seasons', label: 'Seasons' },
					{ id: 'solemnities', label: 'Solemnities' },
					{ id: 'prayers', label: 'Prayers' }
				] as opt (opt.id)}
					<button
						type="button"
						class="filter-pill"
						class:active={treeFilter === opt.id}
						onclick={() => (treeFilter = opt.id as TreeFilter)}
					>
						{opt.label}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Content Area -->
	{#if activeTab === 'calendar'}
		<LiturgicalMonthGrid
			year={viewYear}
			month={viewMonth}
			selectedDate={selectedDay?.date ?? null}
			onSelectDay={(day) => (selectedDay = day)}
		/>
	{:else}
		<LiturgicalTreeView
			year={viewYear}
			filter={treeFilter}
			onSelectDay={(day) => (selectedDay = day)}
		/>
	{/if}
</div>

<DayDetailDrawer day={selectedDay} onClose={() => (selectedDay = null)} />

<style>
	.liturgical-page {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.tier-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		min-height: 40px;
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex-wrap: wrap;
	}

	.page-title {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		letter-spacing: -0.01em;
	}

	.cycle-pill {
		font-size: 0.8rem;
		font-weight: 600;
		padding: 0.18rem 0.55rem;
		border-radius: 999px;
		background: #f3efe6;
		border: 1px solid var(--border-subtle, #e5e0d5);
		color: var(--text-muted, #57534e);
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.today-btn {
		padding: 0.34rem 0.75rem;
		font-size: 0.8rem;
		font-weight: 600;
		border-radius: 6px;
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #d6cfc2);
		color: var(--text-primary, #1c1917);
		cursor: pointer;
	}

	.today-btn:hover {
		background: #f7f5f0;
	}

	.tier-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
		min-height: 36px;
	}

	.segmented-tabs {
		display: inline-flex;
		background: #f3efe6;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: 6px;
		padding: 2px;
		gap: 2px;
	}

	.tab-btn {
		padding: 0.32rem 0.85rem;
		font-size: 0.85rem;
		font-weight: 600;
		border: none;
		border-radius: 4px;
		background: transparent;
		color: var(--text-muted, #6b655c);
		cursor: pointer;
	}

	.tab-btn.active {
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
	}

	.month-nav {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: 6px;
		padding: 0.18rem 0.35rem;
	}

	.nav-arrow {
		width: 26px;
		height: 26px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		background: transparent;
		border: none;
		border-radius: 4px;
		font-size: 1rem;
		line-height: 1;
		color: var(--text-primary, #1c1917);
		cursor: pointer;
	}

	.nav-arrow:hover {
		background: #f3efe6;
	}

	.month-label {
		min-width: 132px;
		text-align: center;
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text-primary, #1c1917);
	}

	.tree-filters {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		flex-wrap: wrap;
	}

	.filter-pill {
		padding: 0.28rem 0.68rem;
		font-size: 0.82rem;
		font-weight: 500;
		border-radius: 999px;
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		color: var(--text-muted, #6b655c);
		cursor: pointer;
	}

	.filter-pill.active {
		background: var(--text-primary, #1c1917);
		border-color: var(--text-primary, #1c1917);
		color: #fffdfa;
		font-weight: 600;
	}
</style>
