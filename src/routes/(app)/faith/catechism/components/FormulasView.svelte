<script lang="ts">
	import type { CompendiumFormula } from '$lib/liturgical/content/catechism';

	interface Props {
		formulas: CompendiumFormula[];
	}

	let { formulas }: Props = $props();
</script>

{#if formulas.length === 0}
	<div class="empty-state">
		<p>No formulas matched your search.</p>
	</div>
{:else}
	<div class="formulas-grid">
		{#each formulas as formula (formula.id)}
			<article class="formula-card">
				<header class="formula-header">
					<h2 class="formula-title">{formula.title}</h2>
					<span class="formula-stage">{formula.stage}</span>
				</header>
				<ol class="formula-list">
					{#each formula.items as item, idx (`${formula.id}-${idx}`)}
						<li>{item}</li>
					{/each}
				</ol>
			</article>
		{/each}
	</div>
{/if}

<style>
	.formulas-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
		gap: 0.75rem;
	}

	.formula-card {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		padding: 0.85rem 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.formula-header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.formula-title {
		margin: 0;
		font-size: 0.94rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.formula-stage {
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--text-muted, #57534e);
		flex-shrink: 0;
	}

	.formula-list {
		margin: 0;
		padding-left: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.88rem;
		line-height: 1.5;
		color: var(--text-primary, #1c1917);
	}

	.empty-state {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		padding: 1.25rem;
		text-align: center;
		font-size: 0.9rem;
		color: var(--text-muted, #57534e);
	}

	.empty-state p {
		margin: 0;
	}
</style>
