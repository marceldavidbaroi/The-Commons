<script lang="ts">
	import {
		COMPENDIUM_PARTS,
		getCompendiumPartSections
	} from '$lib/liturgical/content/catechism';
	import type { CatechismProgressRow } from '$lib/services/catechism-service';

	interface Props {
		progressMap: Map<string, CatechismProgressRow>;
		initialExpandedPart?: 1 | 2 | 3 | 4 | null;
		onlyPart?: 1 | 2 | 3 | 4 | null;
	}

	let { progressMap, initialExpandedPart = 1, onlyPart = null }: Props = $props();

	let expandedPart = $state<1 | 2 | 3 | 4 | null>(null);

	$effect(() => {
		expandedPart = onlyPart ?? initialExpandedPart;
	});

	const visibleParts = $derived(
		onlyPart !== null ? COMPENDIUM_PARTS.filter((p) => p.part === onlyPart) : COMPENDIUM_PARTS
	);

	function getStatus(slug: string): 'not_started' | 'in_progress' | 'completed' {
		return progressMap.get(slug)?.status ?? 'not_started';
	}

	function togglePart(part: 1 | 2 | 3 | 4) {
		expandedPart = expandedPart === part ? null : part;
	}
</script>

<div class="parts-stack">
	{#each visibleParts as partMeta (partMeta.part)}
		{@const sections = getCompendiumPartSections(partMeta.part)}
		{@const completedSections = sections.filter(
			(s) => progressMap.get(s.slug)?.status === 'completed'
		).length}
		{@const isOpen = onlyPart !== null || expandedPart === partMeta.part}
		<section class="part-block">
			<button
				type="button"
				class="part-header"
				aria-expanded={isOpen}
				onclick={() => togglePart(partMeta.part)}
			>
				<span class="chevron" aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
				<span class="part-title-wrap">
					<span class="part-title">{partMeta.title}</span>
					<span class="part-subtitle">{partMeta.subtitle}</span>
				</span>
				<span class="part-meta">
					{completedSections} / {partMeta.section_count}
				</span>
			</button>

			{#if isOpen}
				<ul class="section-list">
					{#each sections as section (section.slug)}
						{@const status = getStatus(section.slug)}
						{@const bookmarked = progressMap.get(section.slug)?.is_bookmarked ?? false}
						<li class="section-item">
							<a href="/faith/catechism/compendium/{section.slug}" class="section-row">
								<span
									class="status-dot status-{status}"
									aria-label={status === 'completed'
										? 'Completed'
										: status === 'in_progress'
											? 'In progress'
											: 'Not started'}
								>
									{#if status === 'completed'}
										✓
									{:else if status === 'in_progress'}
										◐
									{:else}
										○
									{/if}
								</span>
								<span class="section-main">
									<span class="section-title">{section.title}</span>
									<span class="section-range">
										{section.start_number === section.end_number
											? `Q&A #${section.start_number}`
											: `Q&As #${section.start_number}–${section.end_number}`} · {section.qa_count}
										{section.qa_count === 1 ? 'question' : 'questions'}
									</span>
								</span>
								<span class="section-suffix">
									{#if bookmarked}
										<span class="bookmark-mark" title="Bookmarked" aria-label="Bookmarked">★</span>
									{/if}
									<span class="row-arrow" aria-hidden="true">→</span>
								</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</div>

<style>
	.parts-stack {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
	}

	.part-block {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		overflow: hidden;
	}

	.part-header {
		width: 100%;
		min-height: 52px;
		padding: 0.65rem 0.9rem;
		border: none;
		background: #f8f5ee;
		color: inherit;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		text-align: left;
		cursor: pointer;
	}

	.part-header:hover {
		background: #f1ece1;
	}

	.chevron {
		font-size: 0.85rem;
		color: var(--text-muted, #57534e);
		width: 1rem;
		flex-shrink: 0;
	}

	.part-title-wrap {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
		flex: 1;
	}

	.part-title {
		font-size: 0.94rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.part-subtitle {
		font-size: 0.79rem;
		color: var(--text-muted, #57534e);
	}

	.part-meta {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		font-variant-numeric: tabular-nums;
		flex-shrink: 0;
	}

	.section-list {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 1px solid var(--border-subtle, #e2dcd0);
	}

	.section-item + .section-item {
		border-top: 1px solid #f0ece3;
	}

	.section-row {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		min-height: 48px;
		padding: 0.5rem 0.9rem;
		text-decoration: none;
		color: inherit;
	}

	.section-row:hover {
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

	.section-main {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
		flex: 1;
	}

	.section-title {
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text-primary, #1c1917);
	}

	.section-range {
		font-size: 0.78rem;
		color: var(--text-muted, #57534e);
	}

	.section-suffix {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		flex-shrink: 0;
	}

	.bookmark-mark {
		font-size: 0.82rem;
		color: #8a5a14;
	}

	.row-arrow {
		font-size: 0.85rem;
		color: #a8a29e;
	}
</style>
