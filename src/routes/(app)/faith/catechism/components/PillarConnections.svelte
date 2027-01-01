<script lang="ts">
	import { getLesson, type CatechismLesson } from '$lib/liturgical/content/catechism';
	import type { CatechismProgressRow } from '$lib/services/catechism-service';

	interface Props {
		lesson: CatechismLesson;
		progressMap: Map<string, CatechismProgressRow>;
		onNavigate?: (href: string) => void;
	}

	let { lesson, progressMap, onNavigate }: Props = $props();

	const relatedLessons = $derived(
		lesson.related_lessons
			.map((slug) => getLesson(slug))
			.filter((l): l is CatechismLesson => Boolean(l))
	);

	function formatLabel(slug: string): string {
		return slug
			.split('-')
			.map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
			.join(' ');
	}

	function handleClick(e: MouseEvent, href: string) {
		if (!onNavigate) return;
		e.preventDefault();
		onNavigate(href);
	}
</script>

{#if relatedLessons.length > 0 || lesson.related_prayers.length > 0 || lesson.related_seasons.length > 0}
	<details class="connections">
		<summary class="connections-toggle">Where this connects</summary>
		<div class="connections-body">
			{#if relatedLessons.length > 0}
				<div class="chip-row">
					{#each relatedLessons as rel (rel.slug)}
						{@const done = progressMap.get(rel.slug)?.status === 'completed'}
						{@const href = `/faith/catechism/${rel.slug}`}
						<a {href} class="chip" onclick={(e) => handleClick(e, href)}>
							<span class="chip-dot" class:done aria-hidden="true"></span>
							<span>{rel.title}</span>
						</a>
					{/each}
				</div>
			{/if}

			{#if lesson.related_prayers.length > 0 || lesson.related_seasons.length > 0}
				<div class="chip-row">
					{#each lesson.related_prayers as prayer (prayer)}
						{@const href = `/faith/daily-prayer?entry=${prayer}`}
						<a {href} class="chip chip-secondary" onclick={(e) => handleClick(e, href)}>
							Prayer: {formatLabel(prayer)}
						</a>
					{/each}
					{#each lesson.related_seasons as season (season)}
						{@const href = '/faith/liturgical-year'}
						<a {href} class="chip chip-secondary" onclick={(e) => handleClick(e, href)}>
							Season: {formatLabel(season)}
						</a>
					{/each}
				</div>
			{/if}
		</div>
	</details>
{/if}

<style>
	.connections {
		border-top: 1px solid #f0ece3;
		padding-top: 0.5rem;
	}

	.connections-toggle {
		min-height: 44px;
		display: flex;
		align-items: center;
		font-size: 0.84rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		cursor: pointer;
		list-style: none;
	}

	.connections-toggle::-webkit-details-marker {
		display: none;
	}

	.connections-toggle:hover {
		color: var(--text-primary, #1c1917);
	}

	.connections-body {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding-bottom: 0.5rem;
	}

	.chip-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 36px;
		padding: 0 0.7rem;
		border-radius: 999px;
		border: 1px solid var(--border-subtle, #e2dcd0);
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		font-size: 0.8rem;
		font-weight: 500;
		text-decoration: none;
	}

	.chip:hover {
		background: #f0ece3;
	}

	.chip-secondary {
		color: var(--text-muted, #57534e);
	}

	.chip-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #d6d3d1;
		flex-shrink: 0;
	}

	.chip-dot.done {
		background: #2f6b3c;
	}
</style>
