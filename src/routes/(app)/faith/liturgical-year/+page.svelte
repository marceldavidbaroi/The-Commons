<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { getLiturgicalDay, getLiturgicalYear, parseIsoDate } from '$lib/liturgical/engine';
	import { FIXED_EVENTS } from '$lib/liturgical/data/fixed-events';
	import { LECTIONARY } from '$lib/liturgical/data/lectionary';
	import { getLocalTodayIso } from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';
	import DayDetailDrawer from '../../liturgical/components/DayDetailDrawer.svelte';
	import LiturgicalMonthGrid from '../../liturgical/components/LiturgicalMonthGrid.svelte';
	import ChurchYearView from '../../liturgical/components/ChurchYearView.svelte';

	type LiturgicalView = 'calendar' | 'church-year';

	const todayIso = getLocalTodayIso();
	const todayParts = parseIsoDate(todayIso);
	const todayDay = getLiturgicalDay(todayIso, {
		fixedEvents: FIXED_EVENTS,
		lectionary: LECTIONARY
	});
	const initialParams = browser ? new URLSearchParams(window.location.search) : null;

	function parseInitialInt(key: string, fallback: number, min: number, max: number): number {
		const raw = initialParams?.get(key);
		if (!raw) return fallback;
		const parsed = Number(raw);
		return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : fallback;
	}

	let activeView = $state<LiturgicalView>(
		initialParams?.get('view') === 'church-year' || initialParams?.get('tab') === 'church-year'
			? 'church-year'
			: 'calendar'
	);
	let viewYear = $state(parseInitialInt('year', todayParts.year, 1583, 2999));
	let viewMonth = $state(parseInitialInt('month', todayParts.month, 1, 12));
	let liturgicalYear = $state(
		parseInitialInt('lyear', getLiturgicalYear(todayIso), 1583, 2999)
	);
	let selectedDay = $state<LiturgicalDay | null>(null);

	$effect(() => {
		if (!browser) return;
		const url = new URL(window.location.href);
		const next = new URLSearchParams(url.search);
		next.set('view', activeView);
		if (activeView === 'calendar') {
			next.set('year', String(viewYear));
			next.set('month', String(viewMonth));
			next.delete('lyear');
		} else {
			next.set('lyear', String(liturgicalYear));
			next.delete('year');
			next.delete('month');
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

	const SEASON_CATECHISM_MAP: Record<string, { slug: string; label: string }> = {
		advent: { slug: 'jesus-christ-incarnation', label: 'Incarnation' },
		christmas: { slug: 'jesus-christ-incarnation', label: 'Incarnation' },
		lent: { slug: 'sin-and-mercy', label: 'Sin & Mercy' },
		triduum: { slug: 'paschal-mystery', label: 'Paschal Mystery' },
		easter: { slug: 'paschal-mystery', label: 'Paschal Mystery' }
	};

	const seasonCatechismLink = $derived(
		SEASON_CATECHISM_MAP[todayDay.season] ?? {
			slug: 'what-is-liturgy',
			label: 'What is Liturgy?'
		}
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
		activeView = 'calendar';
		selectedDay = todayDay;
	}
</script>

<svelte:head>
	<title>Liturgical Year | Faith | The Commons</title>
</svelte:head>

<div class="faith-subpage">
	<header class="tier-header">
		<div class="header-left">
			<h1 class="page-title">Liturgical Year</h1>
			<span class="cycle-pill">
				Year {headerCycleDay.sundayCycle} &bull; Cycle {headerCycleDay.weekdayCycle}
			</span>
		</div>
		<div class="header-actions">
			<a
				href="/faith/catechism/{seasonCatechismLink.slug}"
				class="rosary-today-btn"
				title="Open seasonal Catechism lesson"
			>
				Catechism: {seasonCatechismLink.label} &rarr;
			</a>
			<a
				href="/faith/bible-history?view=basics&entry=rosary-mysteries"
				class="rosary-today-btn"
				title="Open today's Rosary mysteries guide"
			>
				Rosary: {todayDay.rosary.name_en}
				<span lang="bn">({todayDay.rosary.name_bn})</span>
			</a>
			<button type="button" class="today-btn" onclick={jumpToToday}>
				Today
			</button>
		</div>
	</header>

	<div class="tier-toolbar">
		<div class="segmented-tabs" role="tablist" aria-label="Liturgical Year view">
			<button
				type="button"
				role="tab"
				aria-selected={activeView === 'calendar'}
				class="tab-btn"
				class:active={activeView === 'calendar'}
				onclick={() => (activeView = 'calendar')}
			>
				Calendar
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeView === 'church-year'}
				class="tab-btn"
				class:active={activeView === 'church-year'}
				onclick={() => (activeView = 'church-year')}
			>
				Church Year
			</button>
		</div>

		{#if activeView === 'calendar'}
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
		{/if}
	</div>

	{#if activeView === 'calendar'}
		<LiturgicalMonthGrid
			year={viewYear}
			month={viewMonth}
			selectedDate={selectedDay?.date ?? null}
			onSelectDay={(day) => (selectedDay = day)}
		/>
	{:else}
		<ChurchYearView {liturgicalYear} onSelectDay={(day) => (selectedDay = day)} />
	{/if}
</div>

<DayDetailDrawer day={selectedDay} onClose={() => (selectedDay = null)} />

<style>
	.faith-subpage {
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
		flex-wrap: wrap;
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
		text-decoration: none;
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
</style>
