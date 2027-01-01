<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { parseIsoDate } from '$lib/liturgical/engine';
	import { getLocalTodayIso } from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';
	import DayDetailDrawer from '../../liturgical/components/DayDetailDrawer.svelte';
	import LiturgicalLibraryView from '../../liturgical/components/LiturgicalLibraryView.svelte';

	const todayParts = parseIsoDate(getLocalTodayIso());
	const initialParams = browser ? new URLSearchParams(window.location.search) : null;

	let entrySlug = $state<string>(initialParams?.get('entry') ?? '');
	let apostlesViewMode = $state<'chart' | 'list'>(
		initialParams?.get('layout') === 'chart' ? 'chart' : 'list'
	);
	let selectedDay = $state<LiturgicalDay | null>(null);

	$effect(() => {
		if (!browser) return;
		const url = new URL(window.location.href);
		const next = new URLSearchParams();
		next.set('layout', apostlesViewMode);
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
</script>

<svelte:head>
	<title>Saints | Faith | The Commons</title>
</svelte:head>

<div class="faith-subpage">
	<header class="tier-header">
		<div class="header-left">
			<h1 class="page-title">Saints</h1>
			<span class="meta-pill">Apostles &amp; Early Followers</span>
		</div>
	</header>

	<LiturgicalLibraryView
		category="apostles"
		year={todayParts.year}
		bind:selectedEntrySlug={entrySlug}
		bind:apostlesViewMode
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
</style>
