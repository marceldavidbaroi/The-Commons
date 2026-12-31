<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { getLiturgicalDay, getLiturgicalYear, parseIsoDate } from '$lib/liturgical/engine';
	import { FIXED_EVENTS } from '$lib/liturgical/data/fixed-events';
	import { LECTIONARY } from '$lib/liturgical/data/lectionary';
	import { LIBRARY_CATEGORIES, type LibraryCategoryId } from '$lib/liturgical/content';
	import { getLocalTodayIso } from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';
	import DayDetailDrawer from './components/DayDetailDrawer.svelte';
	import LiturgicalMonthGrid from './components/LiturgicalMonthGrid.svelte';
	import ChurchYearView from './components/ChurchYearView.svelte';
	import LiturgicalLibraryView from './components/LiturgicalLibraryView.svelte';

	type ActiveTab = 'calendar' | 'church-year' | 'library';

	const todayIso = getLocalTodayIso();
	const todayParts = parseIsoDate(todayIso);
	const todayDay = getLiturgicalDay(todayIso, {
		fixedEvents: FIXED_EVENTS,
		lectionary: LECTIONARY
	});
	const initialParams = browser ? new URLSearchParams(window.location.search) : null;

	function parseInitialTab(): ActiveTab {
		const raw = initialParams?.get('tab');
		if (raw === 'church-year' || raw === 'library' || raw === 'calendar') return raw;
		return 'calendar';
	}

	function parseInitialInt(key: string, fallback: number, min: number, max: number): number {
		const raw = initialParams?.get(key);
		if (!raw) return fallback;
		const parsed = Number(raw);
		return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : fallback;
	}

	function parseInitialCategory(): LibraryCategoryId {
		const raw = initialParams?.get('cat') as LibraryCategoryId | null;
		if (raw && LIBRARY_CATEGORIES.some((c) => c.id === raw)) return raw;
		return LIBRARY_CATEGORIES[0]?.id ?? 'basics';
	}

	let activeTab = $state<ActiveTab>(parseInitialTab());
	let viewYear = $state(parseInitialInt('year', todayParts.year, 1583, 2999));
	let viewMonth = $state(parseInitialInt('month', todayParts.month, 1, 12));
	let liturgicalYear = $state(
		parseInitialInt('lyear', getLiturgicalYear(todayIso), 1583, 2999)
	);
	let libraryCategory = $state<LibraryCategoryId>(parseInitialCategory());
	let libraryEntrySlug = $state<string>(initialParams?.get('entry') ?? '');
	let apostlesViewMode = $state<'chart' | 'list'>(
		initialParams?.get('view') === 'chart' ? 'chart' : 'list'
	);
	let selectedDay = $state<LiturgicalDay | null>(null);

	$effect(() => {
		if (!browser) return;
		const url = new URL(window.location.href);
		const next = new URLSearchParams();
		next.set('tab', activeTab);
		if (activeTab === 'calendar') {
			next.set('year', String(viewYear));
			next.set('month', String(viewMonth));
		} else if (activeTab === 'church-year') {
			next.set('lyear', String(liturgicalYear));
		} else {
			next.set('cat', libraryCategory);
			if (libraryEntrySlug) next.set('entry', libraryEntrySlug);
			if (libraryCategory === 'apostles') next.set('view', apostlesViewMode);
		}
		const nextSearch = `?${next.toString()}`;
		if (url.search !== nextSearch) {
			void goto(`${url.pathname}${nextSearch}`, {
				replaceState: true,
				noScroll: true,
				keepFocus: true
			});
		}
	});

	function selectLibraryCategory(catId: LibraryCategoryId) {
		if (libraryCategory !== catId) {
			libraryCategory = catId;
			libraryEntrySlug = '';
		}
	}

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
		selectedDay = todayDay;
	}

	function openTodaysRosary() {
		activeTab = 'library';
		libraryCategory = 'basics';
		libraryEntrySlug = 'rosary-mysteries';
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
			<button
				type="button"
				class="rosary-today-btn"
				onclick={openTodaysRosary}
				title="Open today's Rosary mysteries guide"
			>
				Rosary: {todayDay.rosary.name_en}
				<span lang="bn">({todayDay.rosary.name_bn})</span>
			</button>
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
				aria-selected={activeTab === 'church-year'}
				class="tab-btn"
				class:active={activeTab === 'church-year'}
				onclick={() => (activeTab = 'church-year')}
			>
				Church Year
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'library'}
				class="tab-btn"
				class:active={activeTab === 'library'}
				onclick={() => (activeTab = 'library')}
			>
				Library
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
		{:else if activeTab === 'church-year'}
			<div class="month-nav" aria-label="Liturgical year navigator">
				<button
					type="button"
					class="nav-arrow"
					aria-label="Previous liturgical year"
					onclick={() => (liturgicalYear -= 1)}
				>
					&lsaquo;
				</button>
				<span class="month-label">{liturgicalYear - 1}&ndash;{liturgicalYear}</span>
				<button
					type="button"
					class="nav-arrow"
					aria-label="Next liturgical year"
					onclick={() => (liturgicalYear += 1)}
				>
					&rsaquo;
				</button>
			</div>
		{:else}
			<div class="tree-filters" role="group" aria-label="Library category">
				{#each LIBRARY_CATEGORIES as cat (cat.id)}
					<button
						type="button"
						class="filter-pill"
						class:active={libraryCategory === cat.id}
						onclick={() => selectLibraryCategory(cat.id)}
					>
						{cat.label} ({cat.entries.length})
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
	{:else if activeTab === 'church-year'}
		<ChurchYearView {liturgicalYear} onSelectDay={(day) => (selectedDay = day)} />
	{:else}
		<LiturgicalLibraryView
			category={libraryCategory}
			year={viewYear}
			bind:selectedEntrySlug={libraryEntrySlug}
			bind:apostlesViewMode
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

	.rosary-today-btn {
		padding: 0.34rem 0.65rem;
		font-size: 0.78rem;
		font-weight: 500;
		border-radius: 6px;
		background: #f5f2eb;
		border: 1px solid var(--border-subtle, #e5e0d5);
		color: var(--text-primary, #1c1917);
		cursor: pointer;
	}

	.rosary-today-btn:hover {
		background: #ece7dc;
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
