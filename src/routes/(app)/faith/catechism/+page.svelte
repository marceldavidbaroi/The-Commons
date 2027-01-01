<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		CATECHISM_LESSONS,
		CATECHISM_STAGES,
		COMPENDIUM_FORMULAS,
		COMPENDIUM_PARTS,
		COMPENDIUM_SECTIONS,
		getStageLessons,
		isStageId,
		searchCatechism
	} from '$lib/liturgical/content/catechism';
	import {
		PART_TO_STAGE_ID,
		STAGE_ARTWORK,
		stripInlineMarkdown
	} from '$lib/liturgical/content/catechism/artwork';
	import { catechismStore } from '$lib/stores/catechism.svelte';
	import StageArtCard from './components/StageArtCard.svelte';
	import StageList from './components/StageList.svelte';
	import CompendiumBrowser from './components/CompendiumBrowser.svelte';
	import FormulasView from './components/FormulasView.svelte';
	import ResurfaceLine from './components/ResurfaceLine.svelte';

	type HubView = 'levels' | 'level1' | 'level2' | 'formulas' | 'saved';

	const FILTER_TABS: { id: HubView; label: string }[] = [
		{ id: 'levels', label: 'All Levels' },
		{ id: 'level1', label: 'Level 1' },
		{ id: 'level2', label: 'Level 2' },
		{ id: 'formulas', label: 'Formulas' },
		{ id: 'saved', label: 'Saved' }
	];

	const MAX_QA_RESULTS = 40;
	const VALID_TABS = new Set<HubView>(['levels', 'level1', 'level2', 'formulas', 'saved']);

	let searchQuery = $state('');

	const activeView = $derived.by<HubView>(() => {
		const raw = page.url.searchParams.get('tab');
		return raw && VALID_TABS.has(raw as HubView) ? (raw as HubView) : 'levels';
	});

	const selectedLevel1Stage = $derived.by<string | null>(() => {
		if (activeView !== 'level1') return null;
		const raw = page.url.searchParams.get('stage');
		return raw && isStageId(raw) ? raw : null;
	});

	const selectedLevel2Part = $derived.by<1 | 2 | 3 | 4 | null>(() => {
		if (activeView !== 'level2') return null;
		const raw = Number(page.url.searchParams.get('part'));
		return raw === 1 || raw === 2 || raw === 3 || raw === 4 ? raw : null;
	});

	onMount(() => {
		void catechismStore.loadProgress();
	});

	const completedLevel1 = $derived(
		CATECHISM_LESSONS.filter(
			(l) => catechismStore.progressMap.get(l.slug)?.status === 'completed'
		).length
	);

	const completedLevel2 = $derived(
		COMPENDIUM_SECTIONS.filter(
			(s) => catechismStore.progressMap.get(s.slug)?.status === 'completed'
		).length
	);

	const continueLesson = $derived(
		CATECHISM_LESSONS.find(
			(l) => catechismStore.progressMap.get(l.slug)?.status !== 'completed'
		) ?? null
	);

	const trimmedQuery = $derived(searchQuery.trim());
	const searchResults = $derived(searchCatechism(searchQuery));

	const filteredFormulas = $derived.by(() => {
		const q = trimmedQuery.toLowerCase();
		if (!q) return COMPENDIUM_FORMULAS;
		return COMPENDIUM_FORMULAS.filter(
			(f) =>
				f.title.toLowerCase().includes(q) ||
				f.items.some((item) => item.toLowerCase().includes(q))
		);
	});

	const savedLessons = $derived(
		CATECHISM_LESSONS.filter((l) => catechismStore.progressMap.get(l.slug)?.is_bookmarked)
	);
	const savedSections = $derived(
		COMPENDIUM_SECTIONS.filter((s) => catechismStore.progressMap.get(s.slug)?.is_bookmarked)
	);

	const resultTally = $derived.by(() => {
		if (trimmedQuery) {
			return `${searchResults.lessons.length} lessons · ${searchResults.qas.length} Q&As`;
		}
		if (activeView === 'level1') return `${completedLevel1} / ${CATECHISM_LESSONS.length} done`;
		if (activeView === 'level2') return `${completedLevel2} / ${COMPENDIUM_SECTIONS.length} read`;
		if (activeView === 'formulas') return `${filteredFormulas.length} formulas`;
		if (activeView === 'saved') return `${savedLessons.length + savedSections.length} saved`;
		return '3 levels';
	});

	const displayedQAs = $derived(searchResults.qas.slice(0, MAX_QA_RESULTS));

	function navigateTo(params: { tab: HubView; stage?: string | null; part?: 1 | 2 | 3 | 4 | null }) {
		const url = new URL(page.url);
		if (params.tab === 'levels') {
			url.searchParams.delete('tab');
		} else {
			url.searchParams.set('tab', params.tab);
		}
		if (params.tab === 'level1' && params.stage) {
			url.searchParams.set('stage', params.stage);
		} else {
			url.searchParams.delete('stage');
		}
		if (params.tab === 'level2' && params.part) {
			url.searchParams.set('part', String(params.part));
		} else {
			url.searchParams.delete('part');
		}
		void goto(`${url.pathname}${url.search}`, { noScroll: true, keepFocus: true });
	}

	function selectTab(tabId: HubView) {
		navigateTo({ tab: tabId });
	}

	function openLevel1Stage(stageId: string) {
		navigateTo({ tab: 'level1', stage: stageId });
	}

	function openLevel2Part(part: 1 | 2 | 3 | 4) {
		navigateTo({ tab: 'level2', part });
	}
</script>

<svelte:head>
	<title>Catechism | Faith | The Commons</title>
</svelte:head>

<div class="faith-subpage">
	<header class="tier-header">
		<div class="header-left">
			<h1 class="page-title">Catechism</h1>
			<span class="progress-tally">
				L1 {completedLevel1}/{CATECHISM_LESSONS.length} · L2 {completedLevel2}/{COMPENDIUM_SECTIONS.length}
			</span>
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

		<div class="filter-pills" role="tablist" aria-label="Catechism view">
			{#each FILTER_TABS as tab (tab.id)}
				<button
					type="button"
					role="tab"
					class="pill-btn"
					class:active={activeView === tab.id}
					aria-selected={activeView === tab.id}
					onclick={() => selectTab(tab.id)}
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

	{#if trimmedQuery}
		{#if searchResults.lessons.length === 0 && searchResults.qas.length === 0}
			<div class="empty-state">
				<p>No lessons or Compendium Q&amp;As matched your search.</p>
				<button type="button" class="clear-btn" onclick={() => (searchQuery = '')}>
					Clear search
				</button>
			</div>
		{:else}
			{#if searchResults.lessons.length > 0}
				<section class="search-group" aria-label="Matching Level 1 lessons">
					<h2 class="search-group-title">Level 1 Lessons ({searchResults.lessons.length})</h2>
					<div class="stage-block">
						<ul class="lesson-list">
							{#each searchResults.lessons as lesson (lesson.slug)}
								{@const status = catechismStore.progressMap.get(lesson.slug)?.status ?? 'not_started'}
								<li class="lesson-item">
									<a href="/faith/catechism/{lesson.slug}" class="lesson-row">
										<span class="status-dot status-{status}">
											{status === 'completed' ? '✓' : status === 'in_progress' ? '◐' : '○'}
										</span>
										<span class="lesson-main">
											<span class="lesson-title">{lesson.title}</span>
											<span class="lesson-desc">{stripInlineMarkdown(lesson.core_idea)}</span>
										</span>
										<span class="row-arrow" aria-hidden="true">→</span>
									</a>
								</li>
							{/each}
						</ul>
					</div>
				</section>
			{/if}

			{#if searchResults.qas.length > 0}
				<section class="search-group" aria-label="Matching Compendium Q&As">
					<div class="qa-results-header">
						<h2 class="search-group-title">Compendium Q&amp;As ({searchResults.qas.length})</h2>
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
	{:else if activeView === 'formulas'}
		<FormulasView formulas={filteredFormulas} />
	{:else if activeView === 'saved'}
		{#if savedLessons.length === 0 && savedSections.length === 0}
			<div class="empty-state">
				<p>
					No bookmarked lessons or sections yet. Bookmark anything while reading to revisit it here.
				</p>
			</div>
		{:else}
			<div class="stages-stack">
				{#if savedLessons.length > 0}
					<section class="stage-block">
						<div class="block-header">
							<h2 class="block-title">Level 1 — Saved Lessons</h2>
						</div>
						<ul class="lesson-list">
							{#each savedLessons as lesson (lesson.slug)}
								{@const status = catechismStore.progressMap.get(lesson.slug)?.status ?? 'not_started'}
								<li class="lesson-item">
									<a href="/faith/catechism/{lesson.slug}" class="lesson-row">
										<span class="status-dot status-{status}">
											{status === 'completed' ? '✓' : status === 'in_progress' ? '◐' : '○'}
										</span>
										<span class="lesson-main">
											<span class="lesson-title">{lesson.title}</span>
											<span class="lesson-desc">{stripInlineMarkdown(lesson.core_idea)}</span>
										</span>
										<span class="row-arrow" aria-hidden="true">→</span>
									</a>
								</li>
							{/each}
						</ul>
					</section>
				{/if}

				{#if savedSections.length > 0}
					<section class="stage-block">
						<div class="block-header">
							<h2 class="block-title">Level 2 — Saved Compendium Sections</h2>
						</div>
						<ul class="lesson-list">
							{#each savedSections as section (section.slug)}
								{@const status = catechismStore.progressMap.get(section.slug)?.status ?? 'not_started'}
								<li class="lesson-item">
									<a href="/faith/catechism/compendium/{section.slug}" class="lesson-row">
										<span class="status-dot status-{status}">
											{status === 'completed' ? '✓' : status === 'in_progress' ? '◐' : '○'}
										</span>
										<span class="lesson-main">
											<span class="lesson-title">{section.title}</span>
											<span class="lesson-desc">
												Part {section.part} · Q&amp;As #{section.start_number}–{section.end_number}
											</span>
										</span>
										<span class="row-arrow" aria-hidden="true">→</span>
									</a>
								</li>
							{/each}
						</ul>
					</section>
				{/if}
			</div>
		{/if}
	{:else if activeView === 'level1'}
		{#if selectedLevel1Stage}
			{@const activeStage = CATECHISM_STAGES.find((s) => s.id === selectedLevel1Stage)}
			{#if activeStage}
				{@const stageLessons = getStageLessons(activeStage.id)}
				<nav class="breadcrumb" aria-label="Breadcrumb">
					<button type="button" class="crumb-link" onclick={() => selectTab('levels')}>
						Catechism
					</button>
					<span class="crumb-sep" aria-hidden="true">/</span>
					<button type="button" class="crumb-link" onclick={() => selectTab('level1')}>
						Level 1
					</button>
					<span class="crumb-sep" aria-hidden="true">/</span>
					<span class="crumb-current" aria-current="page">{activeStage.title}</span>
				</nav>
				<StageList
					stage={activeStage}
					lessons={stageLessons}
					progressMap={catechismStore.progressMap}
					showSummaryLink={stageLessons.length > 0}
				/>
			{/if}
		{:else}
			<div class="art-cards-grid">
				{#each CATECHISM_STAGES as stage (stage.id)}
					{@const stageLessons = getStageLessons(stage.id)}
					{@const done = stageLessons.filter(
						(l) => catechismStore.progressMap.get(l.slug)?.status === 'completed'
					).length}
					<StageArtCard
						artwork={STAGE_ARTWORK[stage.id]}
						title={stage.title}
						subtitle={stage.subtitle}
						description={stage.goal}
						completed={done}
						total={stageLessons.length}
						unitLabel="lessons"
						onOpen={() => openLevel1Stage(stage.id)}
					/>
				{/each}
			</div>
		{/if}
	{:else if activeView === 'level2'}
		{#if selectedLevel2Part !== null}
			{@const activePart = COMPENDIUM_PARTS.find((p) => p.part === selectedLevel2Part)}
			<nav class="breadcrumb" aria-label="Breadcrumb">
				<button type="button" class="crumb-link" onclick={() => selectTab('levels')}>
					Catechism
				</button>
				<span class="crumb-sep" aria-hidden="true">/</span>
				<button type="button" class="crumb-link" onclick={() => selectTab('level2')}>
					Level 2
				</button>
				{#if activePart}
					<span class="crumb-sep" aria-hidden="true">/</span>
					<span class="crumb-current" aria-current="page">{activePart.title}</span>
				{/if}
			</nav>
			<CompendiumBrowser
				progressMap={catechismStore.progressMap}
				initialExpandedPart={selectedLevel2Part}
				onlyPart={selectedLevel2Part}
			/>
		{:else}
			<div class="art-cards-grid">
				{#each COMPENDIUM_PARTS as part (part.part)}
					{@const partSections = COMPENDIUM_SECTIONS.filter((s) => s.part === part.part)}
					{@const done = partSections.filter(
						(s) => catechismStore.progressMap.get(s.slug)?.status === 'completed'
					).length}
					<StageArtCard
						artwork={STAGE_ARTWORK[PART_TO_STAGE_ID[part.part]]}
						title={part.title}
						subtitle={part.subtitle}
						description="{part.qa_count} official Q&As across {part.section_count} sections."
						completed={done}
						total={part.section_count}
						unitLabel="sections"
						onOpen={() => openLevel2Part(part.part)}
					/>
				{/each}
			</div>
		{/if}
	{:else}
		<ResurfaceLine progressMap={catechismStore.progressMap} />

		<div class="levels-stack">
			<!-- Level 1 -->
			<section class="level-card">
				<div class="level-header">
					<div class="level-heading">
						<div class="level-title-row">
							<h2 class="level-title">Level 1: Beginner Guide</h2>
							<span class="level-badge badge-start">Start Here</span>
						</div>
						<p class="level-desc">
							27 short lessons across 5 parts — plain-language core ideas paired with 83 key Q&amp;As.
						</p>
					</div>
					<div class="level-actions">
						<span class="level-progress">{completedLevel1} / {CATECHISM_LESSONS.length}</span>
						<button type="button" class="open-btn" onclick={() => selectTab('level1')}>
							Open →
						</button>
					</div>
				</div>
				<div class="level-cards-body">
					<div class="art-cards-grid">
						{#each CATECHISM_STAGES as stage (stage.id)}
							{@const stageLessons = getStageLessons(stage.id)}
							{@const done = stageLessons.filter(
								(l) => catechismStore.progressMap.get(l.slug)?.status === 'completed'
							).length}
							<StageArtCard
								artwork={STAGE_ARTWORK[stage.id]}
								title={stage.title}
								subtitle={stage.subtitle}
								description={stage.goal}
								completed={done}
								total={stageLessons.length}
								unitLabel="lessons"
								onOpen={() => openLevel1Stage(stage.id)}
							/>
						{/each}
					</div>
				</div>
			</section>

			<!-- Level 2 -->
			<section class="level-card">
				<div class="level-header">
					<div class="level-heading">
						<div class="level-title-row">
							<h2 class="level-title">Level 2: Complete Compendium</h2>
							<span class="level-badge">598 Q&amp;As</span>
						</div>
						<p class="level-desc">
							All 598 official Q&amp;As organized into the 4 Parts and 89 sections — unlocked anytime.
						</p>
					</div>
					<div class="level-actions">
						<span class="level-progress">{completedLevel2} / {COMPENDIUM_SECTIONS.length}</span>
						<button type="button" class="open-btn" onclick={() => selectTab('level2')}>
							Open →
						</button>
					</div>
				</div>
				<div class="level-cards-body">
					<div class="art-cards-grid">
						{#each COMPENDIUM_PARTS as part (part.part)}
							{@const partSections = COMPENDIUM_SECTIONS.filter((s) => s.part === part.part)}
							{@const done = partSections.filter(
								(s) => catechismStore.progressMap.get(s.slug)?.status === 'completed'
							).length}
							<StageArtCard
								artwork={STAGE_ARTWORK[PART_TO_STAGE_ID[part.part]]}
								title={part.title}
								subtitle={part.subtitle}
								description="{part.qa_count} official Q&As across {part.section_count} sections."
								completed={done}
								total={part.section_count}
								unitLabel="sections"
								onOpen={() => openLevel2Part(part.part)}
							/>
						{/each}
					</div>
				</div>
			</section>

			<!-- Level 3 -->
			<section class="level-card level-muted">
				<div class="level-header">
					<div class="level-heading">
						<div class="level-title-row">
							<h2 class="level-title">Level 3: Full Catechism (CCC 1–2865)</h2>
							<span class="level-badge badge-muted">Coming soon</span>
						</div>
						<p class="level-desc">
							All 2,865 paragraphs of the Catechism of the Catholic Church across its 4 Parts, stored with paginated study reading.
						</p>
					</div>
				</div>
				<div class="planned-parts">
					<span>Part 1: The Profession of Faith</span>
					<span>Part 2: The Celebration of the Christian Mystery</span>
					<span>Part 3: Life in Christ</span>
					<span>Part 4: Christian Prayer</span>
				</div>
			</section>
		</div>
	{/if}
</div>

<style>
	.faith-subpage {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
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

	.levels-stack,
	.stages-stack {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.level-card {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		overflow: hidden;
	}

	.level-muted {
		background: #f8f5ee;
		opacity: 0.85;
	}

	.level-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.85rem;
		padding: 0.85rem 1rem;
		border-bottom: 1px solid #f0ece3;
		flex-wrap: wrap;
	}

	.level-heading {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		min-width: 0;
		flex: 1 1 240px;
	}

	.level-title-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.level-title {
		margin: 0;
		font-size: 1.02rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.level-badge {
		font-size: 0.72rem;
		font-weight: 600;
		padding: 0.14rem 0.45rem;
		border-radius: 999px;
		background: #f0ece3;
		color: var(--text-muted, #57534e);
	}

	.badge-start {
		background: #eef6f0;
		color: #214e2b;
	}

	.badge-muted {
		background: #ece8df;
		color: #78716c;
	}

	.level-desc {
		margin: 0;
		font-size: 0.85rem;
		color: var(--text-muted, #57534e);
		line-height: 1.45;
	}

	.level-actions {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex-shrink: 0;
	}

	.level-progress {
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		font-variant-numeric: tabular-nums;
	}

	.open-btn {
		min-height: 38px;
		padding: 0 0.75rem;
		border-radius: 7px;
		border: 1px solid var(--border-subtle, #e2dcd0);
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
	}

	.open-btn:hover {
		background: #f0ece3;
	}

	.breadcrumb {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
		font-size: 0.82rem;
		color: var(--text-muted, #57534e);
		padding: 0.1rem 0;
	}

	.crumb-link {
		border: none;
		background: transparent;
		padding: 0.2rem 0.15rem;
		color: var(--text-muted, #57534e);
		font-size: inherit;
		font-weight: 500;
		cursor: pointer;
		text-decoration: none;
		border-radius: 4px;
	}

	.crumb-link:hover {
		color: var(--text-primary, #1c1917);
		text-decoration: underline;
	}

	.crumb-sep {
		color: #a8a29e;
	}

	.crumb-current {
		color: var(--text-primary, #1c1917);
		font-weight: 600;
	}

	.level-cards-body {
		padding: 0.9rem 1rem 1rem;
	}

	.art-cards-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 0.85rem;
	}

	.show-all-btn {
		align-self: flex-start;
		min-height: 36px;
		padding: 0 0.65rem;
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 7px;
		background: #fffdfa;
		color: var(--text-muted, #57534e);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
	}

	.show-all-btn:hover {
		color: var(--text-primary, #1c1917);
		background: #f0ece3;
	}

	.parts-grid {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.parts-grid li + li {
		border-top: 1px solid #f0ece3;
	}

	.part-row-btn {
		width: 100%;
		min-height: 46px;
		padding: 0.5rem 1rem;
		border: none;
		background: transparent;
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.4fr) auto;
		align-items: center;
		gap: 0.75rem;
		text-align: left;
		cursor: pointer;
	}

	.part-row-btn:hover {
		background: #f7f3ea;
	}

	.part-name {
		font-size: 0.88rem;
		font-weight: 600;
		color: var(--text-primary, #1c1917);
	}

	.part-sub {
		font-size: 0.8rem;
		color: var(--text-muted, #57534e);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.part-count {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		font-variant-numeric: tabular-nums;
	}

	.planned-parts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem 1rem;
		padding: 0.7rem 1rem;
		font-size: 0.82rem;
		color: var(--text-muted, #57534e);
	}

	.stage-block {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		overflow: hidden;
	}

	.block-header {
		padding: 0.6rem 0.9rem;
		background: #f8f5ee;
		border-bottom: 1px solid var(--border-subtle, #e2dcd0);
	}

	.block-title {
		margin: 0;
		font-size: 0.92rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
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

	.search-group {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.search-group-title {
		margin: 0;
		font-size: 0.9rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.qa-results-header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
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

	@media (max-width: 640px) {
		.search-wrap {
			flex: 1 1 100%;
		}
		.pill-btn,
		.open-btn {
			min-height: 44px;
		}
		.part-row-btn {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.part-sub {
			grid-column: 1 / -1;
			order: 3;
			white-space: normal;
		}
		.qa-body {
			padding-left: 0.9rem;
		}
	}
</style>
