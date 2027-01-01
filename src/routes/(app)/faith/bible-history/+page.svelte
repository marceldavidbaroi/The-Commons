<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { parseIsoDate } from '$lib/liturgical/engine';
	import { getLocalTodayIso } from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';
	import DayDetailDrawer from '../../liturgical/components/DayDetailDrawer.svelte';
	import LiturgicalLibraryView from '../../liturgical/components/LiturgicalLibraryView.svelte';

	type StudyView = 'map' | 'basics';

	const todayParts = parseIsoDate(getLocalTodayIso());
	const initialParams = browser ? new URLSearchParams(window.location.search) : null;

	let studyView = $state<StudyView>(
		initialParams?.get('view') === 'basics' || initialParams?.get('cat') === 'basics'
			? 'basics'
			: 'map'
	);
	let entrySlug = $state<string>(initialParams?.get('entry') ?? '');
	let selectedDay = $state<LiturgicalDay | null>(null);

	$effect(() => {
		if (!browser) return;
		const url = new URL(window.location.href);
		const next = new URLSearchParams();
		next.set('view', studyView);
		if (entrySlug) next.set('entry', entrySlug);
		const nextSearch = `?${next.toString()}`;
		if (url.search !== nextSearch) {
			void goto(`${url.pathname}${nextSearch}`, {
				replaceState: true,
				noScroll: true,
				keepFocus: true
			});
		}
	});

	function selectStudyView(view: StudyView) {
		if (studyView !== view) {
			studyView = view;
			entrySlug = '';
		}
	}
</script>

<svelte:head>
	<title>Bible &amp; History | Faith | The Commons</title>
</svelte:head>

<div class="faith-subpage">
	<header class="tier-header">
		<div class="header-left">
			<h1 class="page-title">Bible &amp; History</h1>
		</div>

		<div class="segmented-tabs" role="tablist" aria-label="Bible and History view">
			<button
				type="button"
				role="tab"
				aria-selected={studyView === 'map'}
				class="tab-btn"
				class:active={studyView === 'map'}
				onclick={() => selectStudyView('map')}
			>
				Maps
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={studyView === 'basics'}
				class="tab-btn"
				class:active={studyView === 'basics'}
				onclick={() => selectStudyView('basics')}
			>
				Guides
			</button>
		</div>
	</header>

	<LiturgicalLibraryView
		category={studyView}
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
	}

	.page-title {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		letter-spacing: -0.01em;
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
</style>
