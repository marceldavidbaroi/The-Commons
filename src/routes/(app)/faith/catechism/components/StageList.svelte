<script lang="ts">
	import type {
		CatechismLesson,
		CatechismStageMeta
	} from '$lib/liturgical/content/catechism';
	import { stripInlineMarkdown } from '$lib/liturgical/content/catechism/artwork';
	import type { CatechismProgressRow } from '$lib/services/catechism-service';

	interface Props {
		stage: CatechismStageMeta;
		lessons: CatechismLesson[];
		progressMap: Map<string, CatechismProgressRow>;
		collapsible?: boolean;
		defaultCollapsed?: boolean;
		showSummaryLink?: boolean;
	}

	let {
		stage,
		lessons,
		progressMap,
		collapsible = false,
		defaultCollapsed = false,
		showSummaryLink = true
	}: Props = $props();

	let manualExpanded = $state<boolean | null>(null);
	const isCollapsed = $derived(
		collapsible ? (manualExpanded === null ? defaultCollapsed : !manualExpanded) : false
	);

	const completedCount = $derived(
		lessons.filter((l) => progressMap.get(l.slug)?.status === 'completed').length
	);

	function getStatus(slug: string): 'not_started' | 'in_progress' | 'completed' {
		return progressMap.get(slug)?.status ?? 'not_started';
	}

	function isBookmarked(slug: string): boolean {
		return progressMap.get(slug)?.is_bookmarked ?? false;
	}

	function toggleExpand() {
		manualExpanded = isCollapsed;
	}
</script>

<section class="stage-block" aria-labelledby="stage-heading-{stage.id}">
	<div class="stage-header">
		{#if collapsible}
			<button
				type="button"
				class="stage-toggle"
				aria-expanded={!isCollapsed}
				onclick={toggleExpand}
			>
				<span class="stage-chevron" aria-hidden="true">{isCollapsed ? '▸' : '▾'}</span>
				<span class="stage-title-group">
					<h2 id="stage-heading-{stage.id}" class="stage-title">{stage.title}</h2>
					<span class="stage-subtitle">{stage.subtitle}</span>
				</span>
			</button>
		{:else}
			<div class="stage-heading-wrap">
				<h2 id="stage-heading-{stage.id}" class="stage-title">{stage.title}</h2>
				<span class="stage-subtitle">{stage.subtitle}</span>
			</div>
		{/if}

		<div class="stage-meta">
			<span class="stage-count">{completedCount} / {lessons.length}</span>
			{#if showSummaryLink && lessons.length > 0}
				<a href="/faith/catechism/summary/{stage.id}" class="summary-link">Summary</a>
			{/if}
		</div>
	</div>

	{#if !isCollapsed}
		{#if stage.goal}
			<p class="stage-goal">{stage.goal}</p>
		{/if}

		{#if lessons.length === 0}
			<p class="stage-placeholder">Lessons for this stage are coming next.</p>
		{:else}
			<ul class="lesson-list">
				{#each lessons as lesson (lesson.slug)}
					{@const status = getStatus(lesson.slug)}
					{@const bookmarked = isBookmarked(lesson.slug)}
					<li class="lesson-item">
						<a href="/faith/catechism/{lesson.slug}" class="lesson-row">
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
							<span class="lesson-main">
								<span class="lesson-title">{lesson.title}</span>
								<span class="lesson-desc">{stripInlineMarkdown(lesson.core_idea)}</span>
							</span>
							<span class="lesson-suffix">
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
	{/if}
</section>

<style>
	.stage-block {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		overflow: hidden;
	}

	.stage-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.65rem 0.9rem;
		background: #f8f5ee;
		border-bottom: 1px solid var(--border-subtle, #e2dcd0);
	}

	.stage-toggle {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 44px;
		padding: 0;
		margin: -0.35rem 0;
		border: none;
		background: transparent;
		color: inherit;
		text-align: left;
		cursor: pointer;
		flex: 1;
		min-width: 0;
	}

	.stage-chevron {
		font-size: 0.85rem;
		color: var(--text-muted, #57534e);
		width: 1rem;
		flex-shrink: 0;
	}

	.stage-title-group,
	.stage-heading-wrap {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		flex-wrap: wrap;
		min-width: 0;
	}

	.stage-title {
		margin: 0;
		font-size: 0.95rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.stage-subtitle {
		font-size: 0.8rem;
		color: var(--text-muted, #57534e);
	}

	.stage-meta {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		flex-shrink: 0;
	}

	.stage-count {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		font-variant-numeric: tabular-nums;
	}

	.summary-link {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--text-primary, #1c1917);
		text-decoration: none;
		padding: 0.2rem 0.5rem;
		border-radius: 6px;
		border: 1px solid var(--border-subtle, #e2dcd0);
		background: #fffdfa;
		min-height: 30px;
		display: inline-flex;
		align-items: center;
	}

	.summary-link:hover {
		background: #f0ece3;
	}

	.stage-goal {
		margin: 0;
		padding: 0.55rem 0.9rem;
		font-size: 0.84rem;
		color: var(--text-muted, #57534e);
		border-bottom: 1px solid #f0ece3;
	}

	.stage-placeholder {
		margin: 0;
		padding: 0.8rem 0.9rem;
		font-size: 0.84rem;
		color: var(--text-muted, #57534e);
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
		transition: background 120ms ease;
	}

	.lesson-row:hover {
		background: #f7f3ea;
	}

	.status-dot {
		width: 1.25rem;
		flex-shrink: 0;
		text-align: center;
		font-size: 0.95rem;
		line-height: 1;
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

	.lesson-suffix {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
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
