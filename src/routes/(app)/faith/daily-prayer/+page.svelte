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

	const todayIso = getLocalTodayIso();
	const todayParts = parseIsoDate(todayIso);
	const todayDay = getLiturgicalDay(todayIso, {
		fixedEvents: FIXED_EVENTS,
		lectionary: LECTIONARY
	});
	const initialParams = browser ? new URLSearchParams(window.location.search) : null;

	let entrySlug = $state<string>(initialParams?.get('entry') ?? '');
	let selectedDay = $state<LiturgicalDay | null>(null);

	$effect(() => {
		if (!browser) return;
		const url = new URL(window.location.href);
		const next = new URLSearchParams();
		if (entrySlug) next.set('entry', entrySlug);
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
			<span class="meta-pill">Rosary: {todayDay.rosary.name_en}</span>
		</div>
		<div class="header-actions">
			<a href="/faith/bible-history?view=basics&entry=rosary-mysteries" class="secondary-link">
				Rosary Guide &rarr;
			</a>
			<button type="button" class="today-btn" onclick={() => (selectedDay = todayDay)}>
				Today's Readings
			</button>
		</div>
	</header>

	<LiturgicalLibraryView
		category="prayers"
		year={todayParts.year}
		bind:selectedEntrySlug={entrySlug}
		onSelectDay={(day) => (selectedDay = day)}
	/>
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

	.meta-pill {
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
