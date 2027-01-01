<script lang="ts">
	import { getLesson } from '$lib/liturgical/content/catechism';
	import type { CatechismProgressRow } from '$lib/services/catechism-service';

	interface Props {
		progressMap: Map<string, CatechismProgressRow>;
	}

	let { progressMap }: Props = $props();

	let dismissed = $state(false);

	const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

	const candidate = $derived.by(() => {
		const cutoff = Date.now() - SEVEN_DAYS_MS;
		let oldest: { row: CatechismProgressRow; ageMs: number; note: string } | null = null;

		for (const row of progressMap.values()) {
			const note = row.personal_note?.trim() ?? '';
			if (!note) continue;
			const updatedMs = new Date(row.updated_at).getTime();
			if (!Number.isFinite(updatedMs) || updatedMs > cutoff) continue;
			const ageMs = Date.now() - updatedMs;
			if (!oldest || updatedMs < new Date(oldest.row.updated_at).getTime()) {
				oldest = { row, ageMs, note };
			}
		}

		if (!oldest) return null;
		const lesson = getLesson(oldest.row.lesson_slug);
		if (!lesson) return null;

		const weeks = Math.floor(oldest.ageMs / SEVEN_DAYS_MS);
		const ageLabel = weeks >= 2 ? `${weeks} weeks ago` : 'a week ago';
		const snippet = oldest.note.length > 96 ? `${oldest.note.slice(0, 96).trim()}…` : oldest.note;

		return { slug: lesson.slug, title: lesson.title, ageLabel, snippet };
	});
</script>

{#if !dismissed && candidate}
	<div class="resurface-line">
		<a href="/faith/catechism/{candidate.slug}" class="resurface-link">
			<span class="resurface-prefix">From your notes {candidate.ageLabel}:</span>
			<span class="resurface-snippet">“{candidate.snippet}”</span>
		</a>
		<button
			type="button"
			class="dismiss-btn"
			aria-label="Dismiss resurfaced note"
			onclick={() => (dismissed = true)}
		>
			×
		</button>
	</div>
{/if}

<style>
	.resurface-line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.15rem 0.25rem;
		font-size: 0.84rem;
		color: var(--text-muted, #57534e);
	}

	.resurface-link {
		display: inline-flex;
		align-items: baseline;
		gap: 0.35rem;
		flex-wrap: wrap;
		min-height: 36px;
		align-content: center;
		text-decoration: none;
		color: inherit;
		min-width: 0;
	}

	.resurface-link:hover {
		color: var(--text-primary, #1c1917);
	}

	.resurface-prefix {
		font-weight: 600;
	}

	.resurface-snippet {
		font-style: italic;
	}

	.dismiss-btn {
		flex-shrink: 0;
		width: 36px;
		height: 36px;
		border: none;
		background: transparent;
		color: #a8a29e;
		font-size: 1.1rem;
		line-height: 1;
		cursor: pointer;
		border-radius: 6px;
	}

	.dismiss-btn:hover {
		color: var(--text-primary, #1c1917);
		background: #f0ece3;
	}
</style>
