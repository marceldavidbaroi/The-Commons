<script lang="ts">
	import { onMount } from 'svelte';
	import {
		CATECHISM_LESSONS,
		CATECHISM_STAGES,
		COMPENDIUM_FORMULAS,
		getStageLessons,
		searchCatechism,
		type CatechismStageId
	} from '$lib/liturgical/content/catechism';
	import { catechismStore } from '$lib/stores/catechism.svelte';
	import StageList from './components/StageList.svelte';
	import FormulasView from './components/FormulasView.svelte';
	import ResurfaceLine from './components/ResurfaceLine.svelte';

	type HubFilter = 'all' | 'believe' | 'worship' | 'live' | 'pray' | 'formulas' | 'saved';

	const FILTER_TABS: { id: HubFilter; label: string }[] = [
		{ id: 'all', label: 'All' },
		{ id: 'believe', label: 'Believe' },
		{ id: 'worship', label: 'Worship' },
		{ id: 'live', label: 'Live' },
		{ id: 'pray', label: 'Pray' },
		{ id: 'formulas', label: 'Formulas' },
		{ id: 'saved', label: 'Saved' }
	];

	const MAX_QA_RESULTS = 40;

	let activeFilter = $state<HubFilter>('all');
	let searchQuery = $state('');

	onMount(() => {
		void catechismStore.loadProgress();
	});

	const totalLessons = CATECHISM_LESSONS.length;
	const completedLessons = $derived(
		CATECHISM_LESSONS.filter(
			(l) => catechismStore.progressMap.get(l.slug)?.status === 'completed'
		).length
	);

	const continueLesson = $derived(
		CATECHISM_LESSONS.find(
			(l) => catechismStore.progressMap.get(l.slug)?.status !== 'completed'
		) ?? null
	);

	const orientationLessons = getStageLessons('orientation');
	const orientationComplete = $derived(
		orientationLessons.length > 0 &&
			orientationLessons.every(
				(l) => catechismStore.progressMap.get(l.slug)?.status === 'completed'
			)
	);

	const searchResults = $derived(searchCatechism(searchQuery));
	const trimmedQuery = $derived(searchQuery.trim());

	const filteredFormulas = $derived.by(() => {
		const q = trimmedQuery.toLowerCase();
		if (!q) return COMPENDIUM_FORMULAS;
		return COMPENDIUM_FORMULAS.filter(
			(f) =>
				f.title.toLowerCase().includes(q) ||
				f.items.some((item) => item.toLowerCase().includes(q))
		);
	});

	const visibleLessons = $derived.by(() => {
		let list = trimmedQuery ? searchResults.lessons : CATECHISM_LESSONS;
		if (activeFilter === 'saved') {
			list = list.filter((l) => catechismStore.progressMap.get(l.slug)?.is_bookmarked);
		} else if (
			activeFilter === 'believe' ||
			activeFilter === 'worship' ||
			activeFilter === 'live' ||
			activeFilter === 'pray'
		) {
			list = list.filter((l) => l.stage === activeFilter);
		}
		return list;
	});

	const visibleStages = $derived.by(() => {
		if (activeFilter === 'formulas' || activeFilter === 'saved') return [];
		if (activeFilter === 'all') return CATECHISM_STAGES;
		return CATECHISM_STAGES.filter((s) => s.id === (activeFilter as CatechismStageId));
	});

	const resultTally = $derived.by(() => {
		if (activeFilter === 'formulas') return `${filteredFormulas.length} formulas`;
		if (trimmedQuery) {
			return `${visibleLessons.length} lessons · ${searchResults.qas.length} Q&As`;
		}
		return `${visibleLessons.length} lessons`;
	});

	const displayedQAs = $derived(searchResults.qas.slice(0, MAX_QA_RESULTS));
</script>

<svelte:head>
	<title>Catechism | Faith | The Commons</title>
</svelte:head>

<div class="faith-subpage">
	<header class="tier-header">
		<div class="header-left">
			<h1 class="page-title">Catechism</h1>
			<span class="progress-tally">{completedLessons} / {totalLessons} done</span>
		</div>
		<div class="header-actions">
			{#if continueLesson}
				<a href="/faith/catechism/{continueLesson.slug}" class="cta-btn">Continue →</a>
			{:else}
				<a href="/faith/catechism/summary/pray" class="cta-btn">Review Summary</a>
			{/if}
		</div>
	</header>

	<div class="inline-toolbar">
		<div class="search-wrap">
			<input
				type="search"
				class="search-input"
				bind:value={searchQuery}
				placeholder="Search lessons or 598 Q&As..."
				aria-label="Search lessons and Compendium Q&As"
			/>
		</div>

		<div class="filter-pills" role="tablist" aria-label="Catechism filter">
			{#each FILTER_TABS as tab (tab.id)}
				<button
					type="button"
					role="tab"
					class="pill-btn"
					class:active={activeFilter === tab.id}
					aria-selected={activeFilter === tab.id}
					onclick={() => (activeFilter = tab.id)}
				>
					{tab.label}
				</button>
			{/each}
		</div>

		<span class="toolbar-count">{resultTally}</span>
	</div>

	{#if catechismStore.error}
		<div class="error-banner" role="alert">
			{catechismStore.error}
		</div>
	{/if}

	{#if !trimmedQuery && activeFilter === 'all'}
		<ResurfaceLine progressMap={catechismStore.progressMap} />
	{/if}

	{#if activeFilter === 'formulas'}
		<FormulasView formulas={filteredFormulas} />
	{:else if activeFilter === 'saved'}
		{#if visibleLessons.length === 0}
			<div class="empty-state">
				<p>
					No bookmarked lessons yet. Bookmark any lesson while reading to revisit it here.
				</p>
			</div>
		{:else}
			<div class="stages-stack">
				<section class="stage-block">
					<ul class="lesson-list">
						{#each visibleLessons as lesson (lesson.slug)}
							{@const status = catechismStore.progressMap.get(lesson.slug)?.status ?? 'not_started'}
							<li class="lesson-item">
								<a href="/faith/catechism/{lesson.slug}" class="lesson-row">
									<span class="status-dot status-{status}">
										{status === 'completed' ? '✓' : status === 'in_progress' ? '◐' : '○'}
									</span>
									<span class="lesson-main">
										<span class="lesson-title">{lesson.title}</span>
										<span class="lesson-desc">{lesson.core_idea}</span>
									</span>
									<span class="row-arrow" aria-hidden="true">→</span>
								</a>
							</li>
						{/each}
					</ul>
				</section>
			</div>
		{/if}
	{:else}
		{#if trimmedQuery && visibleLessons.length === 0 && searchResults.qas.length === 0}
			<div class="empty-state">
				<p>No lessons or Compendium Q&As matched your search.</p>
				<button type="button" class="clear-btn" onclick={() => (searchQuery = '')}>
					Clear search
				</button>
			</div>
		{:else}
			<div class="stages-stack">
				{#each visibleStages as stage (stage.id)}
					{@const stageLessons = visibleLessons.filter((l) => l.stage === stage.id)}
					{#if !trimmedQuery || stageLessons.length > 0}
						<StageList
							{stage}
							lessons={stageLessons}
							progressMap={catechismStore.progressMap}
							collapsible={stage.id === 'orientation'}
							defaultCollapsed={stage.id === 'orientation' && orientationComplete && !trimmedQuery}
							showSummaryLink={stageLessons.length > 0}
						/>
					{/if}
				{/each}
			</div>

			{#if trimmedQuery && searchResults.qas.length > 0}
				<section class="qa-results" aria-label="Matching Compendium Q&As">
					<div class="qa-results-header">
						<h2 class="qa-results-title">Compendium Q&amp;As ({searchResults.qas.length})</h2>
						{#if searchResults.qas.length > MAX_QA_RESULTS}
							<span class="qa-limit-note">
								Showing first {MAX_QA_RESULTS} of {searchResults.qas.length}
							</span>
						{/if}
					</div>
					<div class="qa-list">
						{#each displayedQAs as qa (qa.number)}
							<details class="qa-item">
								<summary class="qa-summary">
									<span class="qa-num">#{qa.number}</span>
									<span class="qa-question">{qa.question}</span>
								</summary>
								<div class="qa-body">
									<p class="qa-answer">{qa.answer}</p>
									<p class="qa-meta">
										Part {qa.part} · {qa.section}
										{#if qa.ccc_refs.length > 0}
											· CCC {qa.ccc_refs.join(', ')}
										{/if}
									</p>
								</div>
							</details>
						{/each}
					</div>
				</section>
			{/if}
		{/if}
	{/if}
</div>

<style>
	.faith-subpage {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		min-width: 0;
	}

	.tier-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		min-height: 44px;
		flex-wrap: wrap;
	}

	.header-left {
		display: flex;
		align-items: baseline;
		gap: 0.65rem;
		flex-wrap: wrap;
	}

	.page-title {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		letter-spacing: -0.01em;
	}

	.progress-tally {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		font-variant-numeric: tabular-nums;
	}

	.cta-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 0.9rem;
		border-radius: 8px;
		background: #1c1917;
		color: #fffdfa;
		font-size: 0.84rem;
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
	}

	.cta-btn:hover {
		background: #292524;
	}

	.inline-toolbar {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		min-width: 0;
		flex-wrap: wrap;
	}

	.search-wrap {
		flex: 1 1 200px;
		min-width: 160px;
	}

	.search-input {
		width: 100%;
		min-height: 44px;
		padding: 0 0.75rem;
		border-radius: 8px;
		border: 1px solid var(--border-subtle, #e2dcd0);
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		font-size: 0.88rem;
		box-sizing: border-box;
	}

	.search-input::placeholder {
		color: #a8a29e;
	}

	.filter-pills {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		padding: 2px;
		border-radius: 8px;
		background: #f0ece3;
		border: 1px solid var(--border-subtle, #e2dcd0);
		overflow-x: auto;
		max-width: 100%;
		-webkit-overflow-scrolling: touch;
		scrollbar-width: none;
	}

	.filter-pills::-webkit-scrollbar {
		display: none;
	}

	.pill-btn {
		flex-shrink: 0;
		min-height: 38px;
		padding: 0 0.7rem;
		border: none;
		border-radius: 6px;
		background: transparent;
		color: var(--text-muted, #57534e);
		font-size: 0.8rem;
		font-weight: 600;
		cursor: pointer;
		white-space: nowrap;
	}

	.pill-btn:hover {
		color: var(--text-primary, #1c1917);
	}

	.pill-btn.active {
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
	}

	.toolbar-count {
		font-size: 0.78rem;
		color: var(--text-muted, #57534e);
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}

	.error-banner {
		padding: 0.65rem 0.85rem;
		border-radius: 8px;
		border: 1px solid #e7c5c5;
		background: #fdf2f2;
		color: #8b2626;
		font-size: 0.85rem;
	}

	.stages-stack {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.stage-block {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		overflow: hidden;
	}

	.lesson-list {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.lesson-item + .lesson-item {
		border-top: 1px solid #f0ece3;
	}

	.lesson-row {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		min-height: 48px;
		padding: 0.55rem 0.9rem;
		text-decoration: none;
		color: inherit;
	}

	.lesson-row:hover {
		background: #f7f3ea;
	}

	.status-dot {
		width: 1.25rem;
		flex-shrink: 0;
		text-align: center;
		font-size: 0.95rem;
		color: #a8a29e;
	}

	.status-in_progress {
		color: #8a5a14;
	}

	.status-completed {
		color: #2f6b3c;
		font-weight: 700;
	}

	.lesson-main {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
		flex: 1;
	}

	.lesson-title {
		font-size: 0.92rem;
		font-weight: 600;
		color: var(--text-primary, #1c1917);
	}

	.lesson-desc {
		font-size: 0.8rem;
		color: var(--text-muted, #57534e);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.row-arrow {
		font-size: 0.85rem;
		color: #a8a29e;
		flex-shrink: 0;
	}

	.qa-results {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		margin-top: 0.25rem;
	}

	.qa-results-header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.qa-results-title {
		margin: 0;
		font-size: 0.92rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.qa-limit-note {
		font-size: 0.76rem;
		color: var(--text-muted, #57534e);
	}

	.qa-list {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		overflow: hidden;
	}

	.qa-item + .qa-item {
		border-top: 1px solid #f0ece3;
	}

	.qa-summary {
		display: flex;
		align-items: baseline;
		gap: 0.55rem;
		min-height: 44px;
		padding: 0.65rem 0.9rem;
		cursor: pointer;
		list-style: none;
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text-primary, #1c1917);
	}

	.qa-summary::-webkit-details-marker {
		display: none;
	}

	.qa-num {
		font-size: 0.76rem;
		font-weight: 700;
		color: var(--text-muted, #57534e);
		font-variant-numeric: tabular-nums;
		flex-shrink: 0;
	}

	.qa-question {
		flex: 1;
		min-width: 0;
	}

	.qa-body {
		padding: 0 0.9rem 0.85rem 2.6rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.qa-answer {
		margin: 0;
		font-size: 0.92rem;
		line-height: 1.65;
		color: var(--text-primary, #1c1917);
		white-space: pre-line;
	}

	.qa-meta {
		margin: 0;
		font-size: 0.76rem;
		color: var(--text-muted, #57534e);
	}

	.empty-state {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		padding: 1.5rem 1rem;
		text-align: center;
		font-size: 0.9rem;
		color: var(--text-muted, #57534e);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}

	.empty-state p {
		margin: 0;
	}

	.clear-btn {
		min-height: 44px;
		padding: 0 0.9rem;
		border-radius: 8px;
		border: 1px solid var(--border-subtle, #e2dcd0);
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		font-size: 0.84rem;
		font-weight: 600;
		cursor: pointer;
	}

	.clear-btn:hover {
		background: #f0ece3;
	}

	@media (max-width: 640px) {
		.inline-toolbar {
			gap: 0.45rem;
		}
		.search-wrap {
			flex: 1 1 100%;
		}
		.pill-btn {
			min-height: 44px;
		}
		.qa-body {
			padding-left: 0.9rem;
		}
	}
</style>
