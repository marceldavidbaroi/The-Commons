<script lang="ts">
	import { onMount } from 'svelte';
	import { getDailyCatechismQueue } from '$lib/liturgical/content/catechism';
	import { catechismStore } from '$lib/stores/catechism.svelte';
	import { getLocalTodayIso } from '$lib/liturgical/utils';

	interface Props {
		onNavigate?: () => void;
	}

	let { onNavigate }: Props = $props();

	const todayIso = getLocalTodayIso();

	onMount(() => {
		void catechismStore.loadProgress();
	});

	const queue = $derived(getDailyCatechismQueue(catechismStore.progressMap, todayIso));

	async function markDone(slug: string) {
		await catechismStore.toggleCompleted(slug);
	}
</script>

<section class="daily-catechism">
	<div class="queue-meta">
		<span class="queue-progress">
			{queue.completedCount} / {queue.totalCount} complete
		</span>
		{#if queue.caughtUpFromMissedDay}
			<span class="queue-note">Includes 1 carry-over (max 2/day)</span>
		{:else if !queue.doneToday}
			<span class="queue-note">Today's reading</span>
		{/if}
	</div>

	{#if catechismStore.error}
		<p class="queue-error" role="alert">{catechismStore.error}</p>
	{/if}

	{#if queue.items.length === 0 && !queue.bonusItem}
		<div class="done-card">
			<h3 class="done-title">You've completed all 116 items</h3>
			<p class="done-text">Level 1 and Level 2 are both finished. Revisit any lesson or section anytime.</p>
			<a href="/faith/catechism" class="read-btn" onclick={() => onNavigate?.()}>
				Open Catechism →
			</a>
		</div>
	{:else if queue.doneToday && queue.bonusItem}
		<div class="done-card">
			<h3 class="done-title">Today's reading is done</h3>
			<p class="done-text">No pressure to do more today. If you want to keep going, here's the next one in order:</p>
		</div>

		<article class="item-card">
			<span class="item-label">{queue.bonusItem.label}</span>
			<h3 class="item-title">{queue.bonusItem.title}</h3>
			<p class="item-preview">{queue.bonusItem.preview}</p>
			<div class="item-actions">
				<button
					type="button"
					class="mark-btn"
					onclick={() => void markDone(queue.bonusItem!.slug)}
				>
					Mark Done
				</button>
				<a href={queue.bonusItem.href} class="read-btn" onclick={() => onNavigate?.()}>
					Read →
				</a>
			</div>
		</article>
	{:else}
		{#each queue.items as item (item.slug)}
			<article class="item-card">
				<span class="item-label">{item.label}</span>
				<h3 class="item-title">{item.title}</h3>
				<p class="item-preview">{item.preview}</p>
				<div class="item-actions">
					<button type="button" class="mark-btn" onclick={() => void markDone(item.slug)}>
						Mark Done
					</button>
					<a href={item.href} class="read-btn" onclick={() => onNavigate?.()}>
						Read →
					</a>
				</div>
			</article>
		{/each}
	{/if}

	<a href="/faith/catechism" class="quiet-cta" onclick={() => onNavigate?.()}>
		Open full Catechism (Levels 1–3) →
	</a>
</section>

<style>
	.daily-catechism {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.queue-meta {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
		font-size: 0.8rem;
		color: var(--text-muted, #57534e);
	}

	.queue-progress {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.queue-note {
		font-size: 0.78rem;
	}

	.queue-error {
		margin: 0;
		padding: 0.55rem 0.75rem;
		border-radius: 8px;
		border: 1px solid #e7c5c5;
		background: #fdf2f2;
		color: #8b2626;
		font-size: 0.84rem;
	}

	.item-card,
	.done-card {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		padding: 0.9rem 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.done-card {
		background: #f3f7f4;
		border-color: #d3e2d7;
	}

	.done-title {
		margin: 0;
		font-size: 0.96rem;
		font-weight: 700;
		color: #214e2b;
	}

	.done-text {
		margin: 0;
		font-size: 0.86rem;
		line-height: 1.5;
		color: var(--text-muted, #57534e);
	}

	.item-label {
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--text-muted, #57534e);
	}

	.item-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		line-height: 1.3;
	}

	.item-preview {
		margin: 0;
		font-size: 0.9rem;
		line-height: 1.6;
		color: var(--text-primary, #1c1917);
	}

	.item-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.25rem;
		flex-wrap: wrap;
	}

	.mark-btn,
	.read-btn {
		min-height: 44px;
		padding: 0 0.9rem;
		border-radius: 8px;
		font-size: 0.86rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		text-decoration: none;
	}

	.mark-btn {
		border: 1px solid var(--border-subtle, #e2dcd0);
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
	}

	.mark-btn:hover {
		background: #f0ece3;
	}

	.read-btn {
		border: 1px solid #1c1917;
		background: #1c1917;
		color: #fffdfa;
	}

	.read-btn:hover {
		background: #292524;
	}

	.quiet-cta {
		display: inline-flex;
		align-items: center;
		font-size: 0.84rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		text-decoration: none;
		padding-top: 0.2rem;
		min-height: 36px;
	}

	.quiet-cta:hover {
		color: var(--text-primary, #1c1917);
	}
</style>
