<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import {
		STAGE_ORDER,
		getStageFormulas,
		getStageLessons,
		getStageMeta,
		isStageId,
		resolveScriptureVerses
	} from '$lib/liturgical/content/catechism';
	import { catechismStore } from '$lib/stores/catechism.svelte';

	onMount(() => {
		void catechismStore.loadProgress();
	});

	const rawStage = $derived(page.params.stage ?? '');
	const validStageId = $derived(isStageId(rawStage) ? rawStage : null);
	const stageMeta = $derived(validStageId ? getStageMeta(validStageId) : undefined);
	const stageLessons = $derived(validStageId ? getStageLessons(validStageId) : []);
	const stageFormulas = $derived(validStageId ? getStageFormulas(validStageId) : []);

	const stageNotes = $derived(
		stageLessons
			.map((lesson) => ({
				lesson,
				note: catechismStore.progressMap.get(lesson.slug)?.personal_note?.trim() ?? ''
			}))
			.filter((entry) => entry.note.length > 0)
	);

	const stageVerses = $derived.by(() => {
		const seen = new Set<string>();
		const refs: string[] = [];
		for (const lesson of stageLessons) {
			for (const ref of lesson.scripture_refs) {
				if (!seen.has(ref)) {
					seen.add(ref);
					refs.push(ref);
				}
			}
		}
		return resolveScriptureVerses(refs);
	});

	const nextStageFirstLesson = $derived.by(() => {
		if (!validStageId) return null;
		const idx = STAGE_ORDER.indexOf(validStageId);
		for (let i = idx + 1; i < STAGE_ORDER.length; i++) {
			const nextLessons = getStageLessons(STAGE_ORDER[i]);
			if (nextLessons.length > 0) {
				return { stage: getStageMeta(STAGE_ORDER[i]), lesson: nextLessons[0] };
			}
		}
		return null;
	});
</script>

<svelte:head>
	<title>{stageMeta ? `${stageMeta.title} Summary` : 'Summary Not Found'} | Catechism | The Commons</title>
</svelte:head>

<div class="summary-shell">
	{#if !validStageId || !stageMeta}
		<div class="not-found">
			<h1>Stage summary not found</h1>
			<p>This stage does not exist.</p>
			<a href="/faith/catechism" class="back-link">← Back to Catechism</a>
		</div>
	{:else}
		<header class="summary-header">
			<a href="/faith/catechism" class="back-link">← Catechism</a>
			<h1 class="summary-title">{stageMeta.title} — Summary</h1>
			<p class="summary-subtitle">{stageMeta.subtitle} · {stageMeta.goal}</p>
		</header>

		<section class="summary-section" aria-labelledby="notes-heading">
			<h2 id="notes-heading" class="section-label">Your Notes</h2>
			{#if stageNotes.length === 0}
				<p class="empty-note">No personal notes recorded in this stage yet.</p>
			{:else}
				<div class="notes-list">
					{#each stageNotes as entry (entry.lesson.slug)}
						<article class="note-card">
							<a href="/faith/catechism/{entry.lesson.slug}" class="note-lesson-link">
								{entry.lesson.title}
							</a>
							<p class="note-text">{entry.note}</p>
						</article>
					{/each}
				</div>
			{/if}
		</section>

		{#if stageFormulas.length > 0}
			<section class="summary-section" aria-labelledby="formulas-heading">
				<h2 id="formulas-heading" class="section-label">Key Formulas</h2>
				<div class="formulas-stack">
					{#each stageFormulas as formula (formula.id)}
						<article class="formula-card">
							<h3 class="formula-title">{formula.title}</h3>
							<ol class="formula-list">
								{#each formula.items as item, idx (`${formula.id}-${idx}`)}
									<li>{item}</li>
								{/each}
							</ol>
						</article>
					{/each}
				</div>
			</section>
		{/if}

		{#if stageVerses.length > 0}
			<section class="summary-section" aria-labelledby="verses-heading">
				<h2 id="verses-heading" class="section-label">Scripture Anchors</h2>
				<div class="verses-stack">
					{#each stageVerses as verse (verse.ref)}
						<blockquote class="verse-card">
							<p class="verse-text">“{verse.text}”</p>
							<footer class="verse-ref">{verse.ref}</footer>
						</blockquote>
					{/each}
				</div>
			</section>
		{/if}

		<footer class="summary-footer">
			<a href="/faith/catechism" class="nav-btn">← Back to Hub</a>
			{#if nextStageFirstLesson}
				<a href="/faith/catechism/{nextStageFirstLesson.lesson.slug}" class="nav-btn nav-primary">
					Start {nextStageFirstLesson.stage?.short_label ?? 'Next Stage'} →
				</a>
			{/if}
		</footer>
	{/if}
</div>

<style>
	.summary-shell {
		width: 100%;
		max-width: 65ch;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.summary-header {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.back-link {
		align-self: flex-start;
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		text-decoration: none;
	}

	.back-link:hover {
		color: var(--text-primary, #1c1917);
	}

	.summary-title {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
		line-height: 1.25;
		color: var(--text-primary, #1c1917);
	}

	.summary-subtitle {
		margin: 0;
		font-size: 0.92rem;
		color: var(--text-muted, #57534e);
		line-height: 1.5;
	}

	.summary-section {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.section-label {
		margin: 0;
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-muted, #57534e);
	}

	.empty-note {
		margin: 0;
		font-size: 0.9rem;
		color: var(--text-muted, #57534e);
	}

	.notes-list,
	.formulas-stack,
	.verses-stack {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.note-card,
	.formula-card {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		padding: 0.85rem 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.note-lesson-link {
		font-size: 0.9rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		text-decoration: none;
	}

	.note-lesson-link:hover {
		text-decoration: underline;
	}

	.note-text {
		margin: 0;
		font-size: 0.94rem;
		line-height: 1.65;
		white-space: pre-line;
	}

	.formula-title {
		margin: 0;
		font-size: 0.94rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.formula-list {
		margin: 0;
		padding-left: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.9rem;
		line-height: 1.5;
	}

	.verse-card {
		margin: 0;
		padding: 0.75rem 0.95rem;
		border-radius: 8px;
		background: #f8f5ee;
		border: 1px solid var(--border-subtle, #e2dcd0);
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.verse-text {
		margin: 0;
		font-size: 0.95rem;
		font-style: italic;
		line-height: 1.65;
	}

	.verse-ref {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
	}

	.summary-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding-top: 0.9rem;
		border-top: 1px solid var(--border-subtle, #e2dcd0);
	}

	.nav-btn {
		min-height: 44px;
		padding: 0 0.95rem;
		border-radius: 8px;
		border: 1px solid var(--border-subtle, #e2dcd0);
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		font-size: 0.88rem;
		font-weight: 600;
		text-decoration: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		white-space: nowrap;
	}

	.nav-btn:hover {
		background: #f0ece3;
	}

	.nav-primary {
		background: #1c1917;
		border-color: #1c1917;
		color: #fffdfa;
	}

	.nav-primary:hover {
		background: #292524;
	}

	.not-found {
		padding: 2rem 1rem;
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.not-found h1 {
		margin: 0;
		font-size: 1.25rem;
	}

	.not-found p {
		margin: 0;
		color: var(--text-muted, #57534e);
	}
</style>
