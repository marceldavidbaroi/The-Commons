<script lang="ts">
	import {
		ROSARY_MYSTERIES,
		ROSARY_MYSTERY_ORDER,
		buildRosaryFlow,
		type RosaryFlowPrayer
	} from '$lib/liturgical/data/rosary';
	import { getPrayer } from '$lib/liturgical/content';
	import { renderPrayerMarkdown, type PrayerLang } from '$lib/liturgical/utils';
	import type { LiturgicalDay, RosaryMysteryType } from '$lib/liturgical/types';
	import PrayerInfoButton from './PrayerInfoButton.svelte';

	interface Props {
		day: LiturgicalDay;
		prayerLang: PrayerLang;
		onChangeLang: (lang: PrayerLang) => void;
	}

	let { day, prayerLang, onChangeLang }: Props = $props();

	let mysteryOverride = $state<{ date: string; type: RosaryMysteryType } | null>(null);
	let openPrayerId = $state<string | null>(null);
	let doneStepsByKey = $state<Record<string, Record<string, boolean>>>({});

	const activeMysteryType = $derived<RosaryMysteryType>(
		mysteryOverride?.date === day.date ? mysteryOverride.type : day.rosary.type
	);
	const stateKey = $derived(`${day.date}:${activeMysteryType}`);
	const doneSteps = $derived(doneStepsByKey[stateKey] ?? {});
	const activeSet = $derived(ROSARY_MYSTERIES[activeMysteryType]);
	const isTodayMystery = $derived(activeMysteryType === day.rosary.type);
	const flowSteps = $derived(buildRosaryFlow(activeMysteryType));
	const doneCount = $derived(flowSteps.filter((s) => doneSteps[s.id]).length);

	function selectMystery(type: RosaryMysteryType) {
		mysteryOverride = type === day.rosary.type ? null : { date: day.date, type };
		openPrayerId = null;
	}

	function toggleStepDone(stepId: string) {
		const current = doneStepsByKey[stateKey] ?? {};
		doneStepsByKey = {
			...doneStepsByKey,
			[stateKey]: { ...current, [stepId]: !current[stepId] }
		};
	}

	function resetProgress() {
		doneStepsByKey = { ...doneStepsByKey, [stateKey]: {} };
		openPrayerId = null;
	}

	function getDoc(prayer: RosaryFlowPrayer) {
		return prayer.slug ? getPrayer(prayer.slug) : undefined;
	}
</script>

<section class="rosary-tab">
	<div class="rosary-toolbar">
		<div class="mystery-tabs" role="tablist" aria-label="Rosary mystery sets">
			{#each ROSARY_MYSTERY_ORDER as type (type)}
				<button
					type="button"
					role="tab"
					class="mystery-tab"
					class:active={activeMysteryType === type}
					aria-selected={activeMysteryType === type}
					onclick={() => selectMystery(type)}
				>
					{ROSARY_MYSTERIES[type].label_en}
				</button>
			{/each}
		</div>

		<div class="lang-toggle" role="group" aria-label="Prayer language">
			<button
				type="button"
				class="lang-btn"
				class:active={prayerLang === 'bn'}
				aria-pressed={prayerLang === 'bn'}
				lang="bn"
				onclick={() => onChangeLang('bn')}
			>
				বাংলা
			</button>
			<button
				type="button"
				class="lang-btn"
				class:active={prayerLang === 'en'}
				aria-pressed={prayerLang === 'en'}
				onclick={() => onChangeLang('en')}
			>
				English
			</button>
		</div>
	</div>

	<div class="mystery-head">
		<div class="mystery-head-top">
			<div class="mystery-title-row">
				<h3 class="mystery-title">
					{#if prayerLang === 'bn'}
						<span lang="bn">{activeSet.name_bn}</span>
					{:else}
						{activeSet.name_en}
					{/if}
				</h3>
				{#if isTodayMystery}
					<span class="today-badge">Today’s Mystery</span>
				{/if}
			</div>
			<div class="progress-wrap">
				<span class="progress-text">{doneCount} / {flowSteps.length} steps</span>
				{#if doneCount > 0}
					<button type="button" class="reset-btn" onclick={resetProgress}>Reset</button>
				{/if}
			</div>
		</div>
		<p class="mystery-sub">
			{#if prayerLang === 'bn'}
				<span lang="bn">{activeSet.days_bn}</span>
			{:else}
				{activeSet.days_en}
			{/if}
		</p>
	</div>

	<ol class="flow-list">
		{#each flowSteps as step (step.id)}
			{@const isDone = Boolean(doneSteps[step.id])}
			<li class="flow-step" class:done={isDone}>
				<div class="step-header">
					<button
						type="button"
						class="step-check"
						class:checked={isDone}
						aria-label="Mark {step.title_en} complete"
						aria-pressed={isDone}
						onclick={() => toggleStepDone(step.id)}
					>
						{#if isDone}✓{:else}{step.order}{/if}
					</button>
					<div class="step-heading">
						<div class="step-title-line">
							<span class="step-title">{prayerLang === 'bn' ? step.title_bn : step.title_en}</span>
							{#if step.decadeNumber}
								<span class="decade-tag">Decade {step.decadeNumber}/5</span>
							{/if}
						</div>
						<span class="step-subtitle">
							{#if prayerLang === 'bn'}
								{step.title_en}{#if step.subtitle_bn} · <span lang="bn">{step.subtitle_bn}</span>{/if}
							{:else}
								<span lang="bn">{step.title_bn}</span>{#if step.subtitle_bn} · <span lang="bn">{step.subtitle_bn}</span>{/if}
							{/if}
						</span>
					</div>
				</div>

				<div class="step-prayers">
					{#each step.prayers as prayer (prayer.id)}
						{@const doc = getDoc(prayer)}
						{@const isOpen = openPrayerId === prayer.id}
						{@const hasBody = Boolean(doc || prayer.inline_en || prayer.inline_bn)}
						<div class="prayer-item">
							<div class="prayer-row-wrap">
								{#if hasBody}
									<button
										type="button"
										class="prayer-row"
										aria-expanded={isOpen}
										onclick={() => (openPrayerId = isOpen ? null : prayer.id)}
									>
										<span class="prayer-text">
											<span class="prayer-label-line">
												<span class="prayer-label">
													{prayerLang === 'bn' ? prayer.label_bn : prayer.label_en}
												</span>
												{#if prayer.repeat}
													<span class="repeat-badge">×{prayer.repeat}</span>
												{/if}
												{#if prayer.optional}
													<span class="optional-tag">Optional</span>
												{/if}
											</span>
											{#if prayer.note_en || prayer.note_bn}
												<span class="prayer-note">
													{prayerLang === 'bn' ? prayer.note_bn : prayer.note_en}
												</span>
											{/if}
										</span>
										<span class="chevron">{isOpen ? '▾' : '▸'}</span>
									</button>
								{:else}
									<div class="prayer-row static">
										<span class="prayer-label">
											{prayerLang === 'bn' ? prayer.label_bn : prayer.label_en}
										</span>
									</div>
								{/if}
								{#if doc}
									<PrayerInfoButton prayer={doc} defaultLang={prayerLang} />
								{/if}
							</div>

							{#if isOpen && hasBody}
								<div class="prayer-content" lang={prayerLang}>
									{#if doc}
										{@html renderPrayerMarkdown(doc.body, prayerLang)}
										{#if prayerLang === 'en' && doc.source_en}
											<p class="prayer-source">Source: {doc.source_en}</p>
										{:else if prayerLang === 'bn' && doc.source_bn}
											<p class="prayer-source" lang="bn">সূত্র: {doc.source_bn}</p>
										{/if}
									{:else}
										<p>{prayerLang === 'bn' ? prayer.inline_bn : prayer.inline_en}</p>
									{/if}
								</div>
							{/if}
						</div>
					{/each}
				</div>
			</li>
		{/each}
	</ol>
</section>

<style>
	.rosary-tab {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.rosary-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
		border-bottom: 1px solid #ece7dc;
		padding-bottom: 0.45rem;
	}

	.mystery-tabs {
		display: flex;
		gap: 0.15rem;
		flex-wrap: wrap;
	}

	.mystery-tab {
		background: transparent;
		border: none;
		border-bottom: 2px solid transparent;
		padding: 0.3rem 0.55rem;
		font-size: 0.8rem;
		font-weight: 500;
		color: #6b655e;
		cursor: pointer;
	}

	.mystery-tab:hover {
		color: #1f1d1a;
	}

	.mystery-tab.active {
		color: #1f1d1a;
		font-weight: 600;
		border-bottom-color: var(--vestment-accent, #1e6b52);
	}

	.lang-toggle {
		display: inline-flex;
		border: 1px solid #e5e0d5;
		border-radius: 6px;
		overflow: hidden;
		background-color: #fffdfa;
	}

	.lang-btn {
		border: none;
		background: transparent;
		padding: 0.25rem 0.55rem;
		font-size: 0.74rem;
		font-weight: 500;
		color: #6b655e;
		cursor: pointer;
	}

	.lang-btn.active {
		background-color: #f3efe6;
		color: #1f1d1a;
		font-weight: 600;
	}

	.mystery-head {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		padding: 0.6rem 0.8rem;
		background-color: #f8f5ef;
		border-left: 3px solid var(--vestment-accent, #1e6b52);
		border-radius: 4px;
	}

	.mystery-head-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.mystery-title-row {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}

	.mystery-title {
		margin: 0;
		font-size: 0.96rem;
		font-weight: 650;
		color: #1f1d1a;
	}

	.today-badge {
		font-size: 0.66rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		padding: 0.1rem 0.4rem;
		border-radius: 9999px;
		background-color: #fffdfa;
		border: 1px solid var(--vestment-accent, #1e6b52);
		color: var(--vestment-accent, #1e6b52);
	}

	.progress-wrap {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.progress-text {
		font-size: 0.75rem;
		font-weight: 600;
		color: #5f5952;
		font-variant-numeric: tabular-nums;
	}

	.reset-btn {
		border: 1px solid #d9d2c5;
		background: #fffdfa;
		border-radius: 4px;
		padding: 0.1rem 0.4rem;
		font-size: 0.7rem;
		color: #5f5952;
		cursor: pointer;
	}

	.reset-btn:hover {
		background-color: #f3efe6;
		color: #1f1d1a;
	}

	.mystery-sub {
		margin: 0;
		font-size: 0.78rem;
		color: #6b655e;
	}

	.flow-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.flow-step {
		border: 1px solid #e5e0d5;
		border-radius: 8px;
		background-color: #fffdfa;
		overflow: hidden;
	}

	.flow-step.done {
		border-color: #d3e2d7;
	}

	.step-header {
		display: flex;
		align-items: flex-start;
		gap: 0.65rem;
		padding: 0.6rem 0.75rem;
		background-color: #faf7f2;
		border-bottom: 1px solid #ede9e0;
	}

	.flow-step.done .step-header {
		background-color: #f3f7f4;
	}

	.step-check {
		flex-shrink: 0;
		width: 24px;
		height: 24px;
		border-radius: 9999px;
		border: 1px solid #cfc7b8;
		background-color: #fffdfa;
		color: #4f4a43;
		font-size: 0.74rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		font-variant-numeric: tabular-nums;
	}

	.step-check.checked {
		border-color: var(--vestment-accent, #1e6b52);
		background-color: var(--vestment-accent, #1e6b52);
		color: #fffdfa;
	}

	.step-heading {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
		flex: 1;
	}

	.step-title-line {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		flex-wrap: wrap;
	}

	.step-title {
		font-size: 0.88rem;
		font-weight: 650;
		color: #1f1d1a;
		line-height: 1.35;
	}

	.decade-tag {
		font-size: 0.68rem;
		font-weight: 600;
		color: #6b655e;
		border: 1px solid #e0d9cc;
		border-radius: 4px;
		padding: 0.05rem 0.35rem;
		background-color: #fffdfa;
	}

	.step-subtitle {
		font-size: 0.76rem;
		color: #6b655e;
		line-height: 1.4;
	}

	.step-prayers {
		display: flex;
		flex-direction: column;
	}

	.prayer-item {
		border-bottom: 1px solid #f0ece3;
	}

	.prayer-item:last-child {
		border-bottom: none;
	}

	.prayer-row-wrap {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding-right: 0.5rem;
	}

	.prayer-row {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		padding: 0.48rem 0.75rem;
		background: transparent;
		border: none;
		text-align: left;
		cursor: pointer;
	}

	.prayer-row.static {
		cursor: default;
	}

	.prayer-row:not(.static):hover {
		background-color: #f8f5ef;
	}

	.prayer-text {
		display: flex;
		flex-direction: column;
		gap: 0.06rem;
		min-width: 0;
	}

	.prayer-label-line {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
	}

	.prayer-label {
		font-size: 0.83rem;
		font-weight: 550;
		color: #1f1d1a;
	}

	.repeat-badge {
		font-size: 0.7rem;
		font-weight: 700;
		color: var(--vestment-accent, #1e6b52);
		background-color: #f3efe6;
		border-radius: 4px;
		padding: 0.04rem 0.35rem;
		font-variant-numeric: tabular-nums;
	}

	.optional-tag {
		font-size: 0.66rem;
		color: #6b655e;
		border: 1px solid #e5e0d5;
		border-radius: 4px;
		padding: 0.02rem 0.3rem;
	}

	.prayer-note {
		font-size: 0.74rem;
		color: #6b655e;
	}

	.chevron {
		font-size: 0.78rem;
		color: #6b655e;
		flex-shrink: 0;
	}

	.prayer-content {
		padding: 0.6rem 0.85rem 0.75rem;
		background-color: #faf7f2;
		border-top: 1px solid #ede9e0;
		font-size: 0.84rem;
		line-height: 1.65;
		color: #2f2c28;
	}

	.prayer-content :global(p) {
		margin: 0 0 0.5rem;
	}

	.prayer-content :global(p:last-child) {
		margin-bottom: 0;
	}

	.prayer-source {
		margin-top: 0.45rem;
		font-size: 0.73rem;
		color: #6b655e;
		font-style: italic;
	}
</style>
