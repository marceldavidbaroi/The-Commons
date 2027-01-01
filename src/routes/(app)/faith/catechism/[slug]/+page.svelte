<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		getAdjacentLessons,
		getLesson,
		getStageMeta,
		resolveCompendiumQAs,
		resolveScriptureVerses
	} from '$lib/liturgical/content/catechism';
	import { catechismStore } from '$lib/stores/catechism.svelte';
	import LessonReader from '../components/LessonReader.svelte';
	import NoteBox from '../components/NoteBox.svelte';
	import PillarConnections from '../components/PillarConnections.svelte';

	const slug = $derived(page.params.slug ?? '');
	const lesson = $derived(getLesson(slug));
	const stageMeta = $derived(lesson ? getStageMeta(lesson.stage) : undefined);
	const qas = $derived(lesson ? resolveCompendiumQAs(lesson.compendium_ids) : []);
	const verses = $derived(lesson ? resolveScriptureVerses(lesson.scripture_refs) : []);
	const adjacency = $derived(getAdjacentLessons(slug));

	const progress = $derived(lesson ? catechismStore.progressMap.get(lesson.slug) ?? null : null);
	const isDone = $derived(progress?.status === 'completed');
	const isBookmarked = $derived(progress?.is_bookmarked ?? false);

	let lastOpenedSlug = '';

	$effect(() => {
		const currentSlug = lesson?.slug;
		if (!currentSlug || currentSlug === lastOpenedSlug) return;
		lastOpenedSlug = currentSlug;
		void (async () => {
			await catechismStore.loadProgress();
			await catechismStore.markOpened(currentSlug);
		})();
	});

	async function navigateSafe(href: string) {
		if (lesson) {
			await catechismStore.flushNote(lesson.slug);
		}
		await goto(href);
	}

	async function handleToggleDone() {
		if (!lesson) return;
		await catechismStore.toggleCompleted(lesson.slug);
	}

	async function handleToggleBookmark() {
		if (!lesson) return;
		await catechismStore.toggleBookmark(lesson.slug);
	}
</script>

<svelte:head>
	<title>{lesson ? `${lesson.title} | Catechism` : 'Lesson Not Found | Catechism'} | The Commons</title>
</svelte:head>

<div class="reader-shell">
	{#if !lesson}
		<div class="not-found">
			<h1>Lesson not found</h1>
			<p>We couldn't find a Catechism lesson at this address.</p>
			<a href="/faith/catechism" class="back-link">← Back to Catechism</a>
		</div>
	{:else}
		<header class="reader-header">
			<a
				href="/faith/catechism"
				class="back-link"
				onclick={(e) => {
					e.preventDefault();
					void navigateSafe('/faith/catechism');
				}}
			>
				← Catechism
			</a>
			{#if stageMeta}
				<span class="stage-crumb">{stageMeta.title} · {stageMeta.subtitle}</span>
			{/if}
			<h1 class="lesson-title">{lesson.title}</h1>
		</header>

		<LessonReader {lesson} {qas} {verses} />

		<section class="note-section" aria-label="Personal note">
			<NoteBox slug={lesson.slug} />
		</section>

		<nav class="reader-footer" aria-label="Lesson actions and navigation">
			<div class="action-row">
				<button
					type="button"
					class="action-btn"
					class:is-done={isDone}
					onclick={() => void handleToggleDone()}
				>
					{isDone ? '✓ Completed' : 'Mark as Done'}
				</button>
				<button
					type="button"
					class="action-btn"
					class:is-bookmarked={isBookmarked}
					onclick={() => void handleToggleBookmark()}
				>
					{isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
				</button>
			</div>

			<div class="nav-row">
				{#if adjacency.prev}
					{@const prevHref = `/faith/catechism/${adjacency.prev.slug}`}
					<a
						href={prevHref}
						class="nav-btn"
						onclick={(e) => {
							e.preventDefault();
							void navigateSafe(prevHref);
						}}
					>
						← Previous
					</a>
				{:else}
					<span></span>
				{/if}

				{#if adjacency.isLastInStage}
					{@const summaryHref = `/faith/catechism/summary/${lesson.stage}`}
					<a
						href={summaryHref}
						class="nav-btn nav-primary"
						onclick={(e) => {
							e.preventDefault();
							void navigateSafe(summaryHref);
						}}
					>
						View Stage Summary →
					</a>
				{:else if adjacency.next}
					{@const nextHref = `/faith/catechism/${adjacency.next.slug}`}
					<a
						href={nextHref}
						class="nav-btn nav-primary"
						onclick={(e) => {
							e.preventDefault();
							void navigateSafe(nextHref);
						}}
					>
						Next →
					</a>
				{/if}
			</div>
		</nav>

		<PillarConnections
			{lesson}
			progressMap={catechismStore.progressMap}
			onNavigate={(href) => void navigateSafe(href)}
		/>
	{/if}
</div>

<style>
	.reader-shell {
		width: 100%;
		max-width: 65ch;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: 1.35rem;
	}

	.reader-header {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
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

	.stage-crumb {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		letter-spacing: 0.02em;
	}

	.lesson-title {
		margin: 0;
		font-size: 1.65rem;
		font-weight: 700;
		line-height: 1.25;
		letter-spacing: -0.015em;
		color: var(--text-primary, #1c1917);
	}

	.note-section {
		padding-top: 0.25rem;
	}

	.reader-footer {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding-top: 1rem;
		border-top: 1px solid var(--border-subtle, #e2dcd0);
	}

	.action-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.action-btn {
		min-height: 44px;
		padding: 0 0.9rem;
		border-radius: 8px;
		border: 1px solid var(--border-subtle, #e2dcd0);
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		font-size: 0.88rem;
		font-weight: 600;
		cursor: pointer;
	}

	.action-btn:hover {
		background: #f0ece3;
	}

	.action-btn.is-done {
		border-color: #2f6b3c;
		background: #eef6f0;
		color: #214e2b;
	}

	.action-btn.is-bookmarked {
		border-color: #8a5a14;
		background: #faf3e6;
		color: #6b4610;
	}

	.nav-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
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
