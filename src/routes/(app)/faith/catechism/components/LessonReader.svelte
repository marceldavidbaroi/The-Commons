<script lang="ts">
	import type {
		CatechismLesson,
		CompendiumQA,
		ScriptureVerse
	} from '$lib/liturgical/content/catechism';

	interface Props {
		lesson: CatechismLesson;
		qas: CompendiumQA[];
		verses: ScriptureVerse[];
	}

	let { lesson, qas, verses }: Props = $props();
</script>

<article class="reader-article">
	<section class="layer layer-core" aria-labelledby="core-idea-heading">
		<h2 id="core-idea-heading" class="layer-label">Core Idea</h2>
		<p class="core-text">{lesson.core_idea}</p>
	</section>

	{#if qas.length > 0 || verses.length > 0}
		<section class="layer layer-text" aria-labelledby="catechism-text-heading">
			<h2 id="catechism-text-heading" class="layer-label">Catechism Text</h2>

			{#if qas.length > 0}
				<div class="qa-stack">
					{#each qas as qa (qa.number)}
						<div class="qa-block">
							<p class="qa-question">
								<span class="qa-num">{qa.number}.</span>
								{qa.question}
							</p>
							<p class="qa-answer">{qa.answer}</p>
							{#if qa.ccc_refs.length > 0}
								<p class="qa-ref">CCC {qa.ccc_refs.join(', ')}</p>
							{/if}
						</div>
					{/each}
				</div>
			{/if}

			{#if verses.length > 0}
				<div class="scripture-stack">
					<h3 class="sub-label">Scripture Anchor</h3>
					{#each verses as verse (verse.ref)}
						<blockquote class="verse-block">
							<p class="verse-text">“{verse.text}”</p>
							<footer class="verse-ref">
								<a href={verse.source_url} target="_blank" rel="noopener noreferrer">
									{verse.ref}
								</a>
							</footer>
						</blockquote>
					{/each}
				</div>
			{/if}
		</section>
	{/if}

	<details class="layer layer-deeper">
		<summary class="deeper-toggle">
			<span>Go Deeper</span>
			<span class="deeper-hint">
				{lesson.ccc_refs.length > 0 ? `CCC ${lesson.ccc_refs.join(', ')}` : 'Summary'}
			</span>
		</summary>
		<div class="deeper-body">
			<ul class="deeper-list">
				{#each lesson.go_deeper as bullet, idx (`${lesson.slug}-gd-${idx}`)}
					<li>{bullet}</li>
				{/each}
			</ul>
			<p class="attribution">
				Official source:
				<a href={lesson.source_url} target="_blank" rel="noopener noreferrer">
					vatican.va/archive
				</a>
			</p>
		</div>
	</details>

	<section class="layer layer-reflect" aria-labelledby="reflect-heading">
		<h2 id="reflect-heading" class="layer-label">Reflect</h2>
		<p class="reflect-text">{lesson.reflection}</p>

		{#if lesson.pray_or_practice}
			<div class="pray-cue">
				<span class="cue-label">{lesson.pray_or_practice_label}</span>
				<p class="cue-text">{lesson.pray_or_practice}</p>
			</div>
		{/if}
	</section>
</article>

<style>
	.reader-article {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		font-size: 1rem;
		line-height: 1.7;
		color: var(--text-primary, #1c1917);
	}

	@media (min-width: 640px) {
		.reader-article {
			font-size: 1.0625rem;
		}
	}

	.layer {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.layer-label {
		margin: 0;
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-muted, #57534e);
	}

	.sub-label {
		margin: 0;
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--text-muted, #57534e);
	}

	.core-text {
		margin: 0;
		font-size: 1.06em;
		line-height: 1.72;
	}

	.qa-stack {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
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

	.scripture-stack {
		margin-top: 0.35rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.verse-block {
		margin: 0;
		padding: 0.75rem 0.95rem;
		border-radius: 8px;
		background: #f8f5ee;
		border: 1px solid var(--border-subtle, #e2dcd0);
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.verse-text {
		margin: 0;
		font-style: italic;
		line-height: 1.65;
	}

	.verse-ref {
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
	}

	.verse-ref a {
		color: inherit;
		text-decoration: none;
	}

	.verse-ref a:hover {
		text-decoration: underline;
	}

	.layer-deeper {
		border: 1px solid var(--border-subtle, #e2dcd0);
		border-radius: 10px;
		background: #fffdfa;
		overflow: hidden;
	}

	.deeper-toggle {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		min-height: 44px;
		padding: 0.55rem 0.9rem;
		font-size: 0.9rem;
		font-weight: 600;
		cursor: pointer;
		list-style: none;
		color: var(--text-primary, #1c1917);
	}

	.deeper-toggle::-webkit-details-marker {
		display: none;
	}

	.deeper-hint {
		font-size: 0.78rem;
		font-weight: 500;
		color: var(--text-muted, #57534e);
	}

	.deeper-body {
		padding: 0 0.9rem 0.9rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		font-size: 0.94rem;
		line-height: 1.65;
		border-top: 1px solid #f0ece3;
	}

	.deeper-list {
		margin: 0.65rem 0 0;
		padding-left: 1.2rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.attribution {
		margin: 0;
		font-size: 0.78rem;
		color: var(--text-muted, #57534e);
	}

	.attribution a {
		color: inherit;
	}

	.layer-reflect {
		padding-top: 0.85rem;
		border-top: 1px solid var(--border-subtle, #e2dcd0);
	}

	.reflect-text {
		margin: 0;
	}

	.pray-cue {
		margin-top: 0.25rem;
		padding: 0.65rem 0.85rem;
		border-radius: 8px;
		background: #f8f5ee;
		border: 1px solid var(--border-subtle, #e2dcd0);
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.cue-label {
		font-size: 0.72rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--text-muted, #57534e);
	}

	.cue-text {
		margin: 0;
		font-size: 0.94rem;
		line-height: 1.6;
	}
</style>
