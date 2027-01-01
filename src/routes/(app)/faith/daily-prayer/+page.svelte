<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { getLiturgicalDay, parseIsoDate } from '$lib/liturgical/engine';
	import { FIXED_EVENTS } from '$lib/liturgical/data/fixed-events';
	import { LECTIONARY } from '$lib/liturgical/data/lectionary';
	import { getLocalTodayIso } from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';
	import DayDetailDrawer from '../../liturgical/components/DayDetailDrawer.svelte';
	import LiturgicalLibraryView from '../../liturgical/components/LiturgicalLibraryView.svelte';
	import TodayPrayerPanel from '../../liturgical/components/TodayPrayerPanel.svelte';

	const todayIso = getLocalTodayIso();
	const todayParts = parseIsoDate(todayIso);
	const todayDay = getLiturgicalDay(todayIso, {
		fixedEvents: FIXED_EVENTS,
		lectionary: LECTIONARY
	});
	const initialParams = browser ? new URLSearchParams(window.location.search) : null;

	let entrySlug = $state<string>(initialParams?.get('entry') ?? '');
	let activeTab = $state<'today' | 'library'>(
		initialParams?.get('entry') || initialParams?.get('tab') === 'library' ? 'library' : 'today'
	);
	let selectedDay = $state<LiturgicalDay | null>(null);

	function openLibraryPrayer(slug: string) {
		entrySlug = slug;
		activeTab = 'library';
	}

	const PRAYER_CATECHISM_MAP: Record<string, { slug: string; label: string }> = {
		'our-father': { slug: 'our-father-part-1', label: 'Our Father' },
		confiteor: { slug: 'sacraments-of-healing', label: 'Healing' },
		'act-of-contrition': { slug: 'sin-and-mercy', label: 'Sin & Mercy' },
		'apostles-creed': { slug: 'who-god-is', label: 'Who God Is' },
		'nicene-creed': { slug: 'who-god-is', label: 'Who God Is' },
		'come-holy-spirit': { slug: 'holy-spirit-and-church', label: 'Holy Spirit' }
	};

	const prayerCatechismLink = $derived(
		activeTab === 'library' && entrySlug && PRAYER_CATECHISM_MAP[entrySlug]
			? PRAYER_CATECHISM_MAP[entrySlug]
			: { slug: 'what-is-prayer', label: 'Prayer' }
	);

	$effect(() => {
		if (!browser) return;
		const url = new URL(window.location.href);
		const next = new URLSearchParams();
		if (activeTab === 'library') {
			next.set('tab', 'library');
			if (entrySlug) next.set('entry', entrySlug);
		}
		const nextSearch = next.toString() ? `?${next.toString()}` : '';
		if (url.search !== nextSearch) {
			void goto(`${url.pathname}${nextSearch}`, {
				replaceState: true,
				noScroll: true,
				keepFocus: true
			});
		}
	});
</script>

<svelte:head>
	<title>Daily Prayer | Faith | The Commons</title>
</svelte:head>

<div class="faith-subpage">
	<header class="tier-header">
		<div class="header-left">
			<h1 class="page-title">Daily Prayer</h1>
			<div class="tab-switch" role="tablist" aria-label="Daily prayer view">
				<button
					type="button"
					role="tab"
					class="tab-btn"
					class:active={activeTab === 'today'}
					aria-selected={activeTab === 'today'}
					onclick={() => (activeTab = 'today')}
				>
					Today
				</button>
				<button
					type="button"
					role="tab"
					class="tab-btn"
					class:active={activeTab === 'library'}
					aria-selected={activeTab === 'library'}
					onclick={() => (activeTab = 'library')}
				>
					Prayer Library
				</button>
			</div>
		</div>
		<div class="header-actions">
			<a
				href="/faith/catechism/{prayerCatechismLink.slug}"
				class="secondary-link"
				title="Learn more in the Catechism"
			>
				Learn more: {prayerCatechismLink.label} &rarr;
			</a>
			<a href="/faith/bible-history?view=basics&entry=rosary-mysteries" class="secondary-link">
				Rosary Guide &rarr;
			</a>
			<button type="button" class="today-btn" onclick={() => (selectedDay = todayDay)}>
				Today's Readings
			</button>
		</div>
	</header>

	{#if activeTab === 'today'}
		<TodayPrayerPanel
			day={todayDay}
			onOpenLibraryPrayer={openLibraryPrayer}
			onOpenReadings={() => (selectedDay = todayDay)}
		/>
	{:else}
		<LiturgicalLibraryView
			category="prayers"
			year={todayParts.year}
			bind:selectedEntrySlug={entrySlug}
			onSelectDay={(day) => (selectedDay = day)}
		/>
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

	.tab-switch {
		display: inline-flex;
		padding: 2px;
		border-radius: 7px;
		background: #f0ece3;
		border: 1px solid var(--border-subtle, #e2dcd0);
		gap: 2px;
	}

	.tab-btn {
		padding: 0.24rem 0.65rem;
		font-size: 0.78rem;
		font-weight: 600;
		border: none;
		border-radius: 5px;
		background: transparent;
		color: var(--text-muted, #57534e);
		cursor: pointer;
	}

	.tab-btn:hover {
		color: var(--text-primary, #1c1917);
	}

	.tab-btn.active {
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.secondary-link {
		font-size: 0.8rem;
		font-weight: 500;
		color: var(--text-secondary, #57534e);
		text-decoration: none;
		padding: 0.34rem 0.6rem;
	}

	.secondary-link:hover {
		color: var(--text-primary, #1c1917);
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
</style>
