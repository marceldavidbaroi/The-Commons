<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		COMPENDIUM_PARTS,
		COMPENDIUM_SOURCE_URL,
		getAdjacentCompendiumSections,
		getCompendiumSection
	} from '$lib/liturgical/content/catechism';
	import { catechismStore } from '$lib/stores/catechism.svelte';
	import NoteBox from '../../components/NoteBox.svelte';

	const slug = $derived(page.params.slug ?? '');
	const section = $derived(getCompendiumSection(slug));
	const partMeta = $derived(
		section ? COMPENDIUM_PARTS.find((p) => p.part === section.part) : undefined
	);
	const adjacency = $derived(getAdjacentCompendiumSections(slug));

	const progress = $derived(section ? catechismStore.progressMap.get(section.slug) ?? null : null);
	const isDone = $derived(progress?.status === 'completed');
	const isBookmarked = $derived(progress?.is_bookmarked ?? false);

	let lastOpenedSlug = '';

	$effect(() => {
		const currentSlug = section?.slug;
		if (!currentSlug || currentSlug === lastOpenedSlug) return;
		lastOpenedSlug = currentSlug;
		void (async () => {
			await catechismStore.loadProgress();
			await catechismStore.markOpened(currentSlug);
		})();
	});

	async function navigateSafe(href: string) {
		if (section) {
			await catechismStore.flushNote(section.slug);
		}
		await goto(href);
	}
</script>

<svelte:head>
	<title
		>{section ? `${section.title} | Compendium` : 'Section Not Found | Catechism'} | The Commons</title
	>
</svelte:head>

<div class="reader-shell">
	{#if !section}
		<div class="not-found">
			<h1>Section not found</h1>
			<p>We couldn't find this Compendium section.</p>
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
			{#if partMeta}
				<span class="part-crumb">
					Level 2 · {partMeta.title} ·
					{section.start_number === section.end_number
						? `Q&A #${section.start_number}`
						: `Q&As #${section.start_number}–${section.end_number}`}
				</span>
			{/if}
			<h1 class="section-title">{section.title}</h1>
		</header>

		<article class="qa-article">
			{#each section.qas as qa (qa.number)}
				<section class="qa-block">
					<h2 class="qa-question">
						<span class="qa-num">{qa.number}.</span>
						{qa.question}
					</h2>
					<p class="qa-answer">{qa.answer}</p>
					{#if qa.ccc_refs.length > 0}
						<p class="qa-ref">CCC {qa.ccc_refs.join(', ')}</p>
					{/if}
				</section>
			{/each}

			<p class="attribution">
				Official source:
				<a href={COMPENDIUM_SOURCE_URL} target="_blank" rel="noopener noreferrer">
					Compendium of the CCC — vatican.va/archive
				</a>
			</p>
		</article>

		<section class="note-section" aria-label="Personal note">
			<NoteBox slug={section.slug} />
		</section>

		<nav class="reader-footer" aria-label="Section actions and navigation">
			<div class="action-row">
				<button
					type="button"
					class="action-btn"
					class:is-done={isDone}
					onclick={() => void catechismStore.toggleCompleted(section.slug)}
				>
					{isDone ? '✓ Completed' : 'Mark as Read'}
				</button>
				<button
					type="button"
					class="action-btn"
					class:is-bookmarked={isBookmarked}
					onclick={() => void catechismStore.toggleBookmark(section.slug)}
				>
					{isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
				</button>
			</div>

			<div class="nav-row">
				{#if adjacency.prev}
					{@const prevHref = `/faith/catechism/compendium/${adjacency.prev.slug}`}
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

				{#if adjacency.next}
					{@const nextHref = `/faith/catechism/compendium/${adjacency.next.slug}`}
					<a
						href={nextHref}
						class="nav-btn nav-primary"
						onclick={(e) => {
							e.preventDefault();
							void navigateSafe(nextHref);
						}}
					>
						Next Section →
					</a>
				{/if}
			</div>
		</nav>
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

	.part-crumb {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
	}

	.section-title {
		margin: 0;
		font-size: 1.55rem;
		font-weight: 700;
		line-height: 1.25;
		letter-spacing: -0.015em;
		color: var(--text-primary, #1c1917);
	}

	.qa-article {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		font-size: 1rem;
		line-height: 1.7;
		color: var(--text-primary, #1c1917);
	}

	@media (min-width: 640px) {
		.qa-article {
			font-size: 1.0625rem;
		}
	}

	.qa-block {
		border-left: 2px solid var(--border-subtle, #e2dcd0);
		padding-left: 0.95rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.qa-question {
		margin: 0;
		font-size: 1em;
		font-weight: 600;
		line-height: 1.5;
	}

	.qa-num {
		color: var(--text-muted, #57534e);
		margin-right: 0.25rem;
		font-variant-numeric: tabular-nums;
	}

	.qa-answer {
		margin: 0;
		white-space: pre-line;
	}

	.qa-ref {
		margin: 0;
		font-size: 0.78rem;
		color: var(--text-muted, #57534e);
	}

	.attribution {
		margin: 0;
		font-size: 0.8rem;
		color: var(--text-muted, #57534e);
	}

	.attribution a {
		color: inherit;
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
