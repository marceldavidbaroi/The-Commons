<script lang="ts">
	import { SEASONS, VESTMENT_COLOR_HEX } from '$lib/liturgical/data/seasons';
	import { getPrayer } from '$lib/liturgical/content';
	import {
		RANK_LABELS,
		formatCitationBangla,
		formatDisplayDate,
		getBibleSearchUrl,
		renderLiturgicalMarkdown
	} from '$lib/liturgical/utils';
	import { addLiturgicalDayToFlashcards } from '$lib/liturgical/flashcard-adapter';
	import type { LiturgicalDay } from '$lib/liturgical/types';

	interface Props {
		day: LiturgicalDay | null;
		onClose: () => void;
		onAddFlashcard?: (day: LiturgicalDay) => Promise<void> | void;
	}

	let { day, onClose, onAddFlashcard }: Props = $props();

	let copiedKey = $state<string | null>(null);
	let prayerOpen = $state(false);
	let flashcardSaved = $state(false);
	let isSavingFlashcard = $state(false);
	let flashcardError = $state<string | null>(null);

	const seasonMeta = $derived(day ? SEASONS[day.season] : null);
	const accentHex = $derived(day ? VESTMENT_COLOR_HEX[day.celebration.color] : '#1E6B52');
	const rankInfo = $derived(day ? RANK_LABELS[day.celebration.rank] : null);

	const linkedPrayer = $derived.by(() => {
		if (!day) return undefined;
		const slug =
			day.celebration.prayer_slug ??
			(day.season === 'easter' ? 'regina-caeli' : 'angelus');
		return getPrayer(slug);
	});

	const readingRows = $derived.by(() => {
		if (!day?.readings) return [];
		const rows: Array<{
			key: string;
			label: string;
			labelBn: string;
			ref: string;
			refBn: string;
		}> = [
			{
				key: 'first',
				label: 'First Reading',
				labelBn: 'প্রথম পাঠ',
				ref: day.readings.first,
				refBn: formatCitationBangla(day.readings.first)
			},
			{
				key: 'psalm',
				label: 'Responsorial Psalm',
				labelBn: 'গীতসংহিতা',
				ref: day.readings.psalm,
				refBn: formatCitationBangla(day.readings.psalm)
			}
		];
		if (day.readings.second) {
			rows.push({
				key: 'second',
				label: 'Second Reading',
				labelBn: 'দ্বিতীয় পাঠ',
				ref: day.readings.second,
				refBn: formatCitationBangla(day.readings.second)
			});
		}
		rows.push({
			key: 'gospel',
			label: 'Gospel',
			labelBn: 'মঙ্গলসমাচার',
			ref: day.readings.gospel,
			refBn: formatCitationBangla(day.readings.gospel)
		});
		return rows;
	});

	async function copyCitation(key: string, text: string) {
		try {
			await navigator.clipboard.writeText(text);
			copiedKey = key;
			setTimeout(() => {
				if (copiedKey === key) copiedKey = null;
			}, 1500);
		} catch {
			// Ignore clipboard failures in restricted contexts
		}
	}

	async function handleAddFlashcard() {
		if (!day || isSavingFlashcard) return;
		isSavingFlashcard = true;
		flashcardError = null;
		flashcardSaved = true;
		try {
			if (onAddFlashcard) {
				await onAddFlashcard(day);
			} else {
				await addLiturgicalDayToFlashcards(day);
			}
			setTimeout(() => {
				flashcardSaved = false;
			}, 2000);
		} catch (err) {
			flashcardSaved = false;
			flashcardError = err instanceof Error ? err.message : 'Failed to save flashcard';
		} finally {
			isSavingFlashcard = false;
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (day && e.key === 'Escape') {
			onClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if day && seasonMeta && rankInfo}
	<div
		class="drawer-backdrop"
		role="presentation"
		onclick={onClose}
	></div>

	<aside
		class="drawer-panel"
		style="--vestment-accent: {accentHex};"
		aria-label="Liturgical Day Details"
	>
		<header class="drawer-header">
			<div class="drawer-header-meta">
				<span class="drawer-date">{formatDisplayDate(day.date)}</span>
				<span class="drawer-cycle-tag">
					{seasonMeta.name_en} &bull; Year {day.sundayCycle} &bull; Cycle {day.weekdayCycle}
				</span>
			</div>
			<button type="button" class="drawer-close" onclick={onClose} aria-label="Close drawer">
				&times;
			</button>
		</header>

		<div class="drawer-hero">
			<div class="drawer-title-row">
				<h2 class="drawer-title">{day.celebration.title_en}</h2>
				<span class="drawer-rank" style="border-color: {accentHex}; color: {accentHex};">
					{rankInfo.label}
				</span>
			</div>
			<p class="drawer-title-bn" lang="bn">{day.celebration.title_bn}</p>

			<div class="drawer-rosary">
				<span>Rosary: <strong>{day.rosary.name_en}</strong></span>
				<span lang="bn" class="drawer-rosary-bn">({day.rosary.name_bn})</span>
			</div>
		</div>

		<div class="drawer-body">
			<!-- Summary -->
			<section class="drawer-section">
				<h3 class="section-label">Summary</h3>
				<p class="summary-en">
					{day.celebration.one_liner_en ?? seasonMeta.theme_en}
				</p>
				<p class="summary-bn" lang="bn">
					{day.celebration.one_liner_bn ?? seasonMeta.theme_bn}
				</p>

				{#if day.displaced.length > 0}
					<div class="displaced-box">
						<span class="displaced-label">Commemorated / Displaced:</span>
						{#each day.displaced as item (item.id)}
							<div class="displaced-item">
								<span>{item.title_en}</span>
								<span class="displaced-bn" lang="bn">({item.title_bn})</span>
							</div>
						{/each}
					</div>
				{/if}
			</section>

			<!-- Lectionary Readings -->
			<section class="drawer-section">
				<h3 class="section-label">
					Lectionary Readings <span class="section-label-bn" lang="bn">(পাঠমালা)</span>
				</h3>
				{#if readingRows.length > 0}
					<div class="readings-list">
						{#each readingRows as row (row.key)}
							<div class="reading-row">
								<div class="reading-info">
									<span class="reading-type">
										{row.label}
										<span class="reading-type-bn" lang="bn">&bull; {row.labelBn}</span>
									</span>
									<span class="reading-ref">{row.ref}</span>
									<span class="reading-ref-bn" lang="bn">{row.refBn}</span>
								</div>
								<div class="reading-actions">
									<button
										type="button"
										class="mini-btn"
										onclick={() => copyCitation(row.key, row.ref)}
									>
										{copiedKey === row.key ? 'Copied' : 'Copy'}
									</button>
									<a
										href={getBibleSearchUrl(row.ref)}
										target="_blank"
										rel="noopener noreferrer"
										class="mini-btn mini-btn-link"
									>
										Open in Bible &nearr;
									</a>
								</div>
							</div>
						{/each}
					</div>
				{:else}
					<p class="no-readings">
						Weekday citation key: <code>{day.lectionaryKey}</code>.
						<a
							href="https://bible.usccb.org/daily-bible-reading"
							target="_blank"
							rel="noopener noreferrer"
							class="inline-link"
						>
							Look up on USCCB &nearr;
						</a>
					</p>
				{/if}
			</section>

			<!-- Collapsible Bilingual Prayer -->
			{#if linkedPrayer}
				<section class="drawer-section">
					<button
						type="button"
						class="prayer-toggle"
						aria-expanded={prayerOpen}
						onclick={() => (prayerOpen = !prayerOpen)}
					>
						<span>
							Prayer: <strong>{linkedPrayer.title_en}</strong>
							<span lang="bn" class="prayer-toggle-bn">({linkedPrayer.title_bn})</span>
						</span>
						<span class="chevron">{prayerOpen ? '▾' : '▸'}</span>
					</button>

					{#if prayerOpen}
						<div class="prayer-content">
							{@html renderLiturgicalMarkdown(linkedPrayer.body)}
						</div>
					{/if}
				</section>
			{/if}
		</div>

		<footer class="drawer-footer">
			<a href="/liturgical" class="footer-link" onclick={onClose}>
				Open Full Calendar &rarr;
			</a>
			<button
				type="button"
				class="flashcard-btn"
				class:saved={flashcardSaved}
				disabled={isSavingFlashcard}
				title={flashcardError ?? 'Save to Liturgical Companion deck'}
				onclick={handleAddFlashcard}
			>
				{flashcardSaved ? 'Saved ✓' : flashcardError ? 'Retry Save' : '+ Add to Flashcards'}
			</button>
		</footer>
	</aside>
{/if}

<style>
	.drawer-backdrop {
		position: fixed;
		inset: 0;
		background-color: rgba(24, 22, 19, 0.35);
		z-index: 60;
	}

	.drawer-panel {
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		width: min(100vw, 440px);
		background-color: #fffdfa;
		border-left: 4px solid var(--vestment-accent);
		z-index: 61;
		display: flex;
		flex-direction: column;
		box-shadow: -8px 0 24px rgba(0, 0, 0, 0.08);
	}

	.drawer-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.85rem 1.15rem;
		border-bottom: 1px solid #e7e2d8;
	}

	.drawer-header-meta {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}

	.drawer-date {
		font-size: 0.8125rem;
		font-weight: 600;
		color: #1f1d1a;
	}

	.drawer-cycle-tag {
		font-size: 0.75rem;
		color: #6b655e;
	}

	.drawer-close {
		width: 28px;
		height: 28px;
		border-radius: 6px;
		border: 1px solid #e5e0d5;
		background: transparent;
		font-size: 1.125rem;
		line-height: 1;
		color: #57524b;
		cursor: pointer;
	}

	.drawer-close:hover {
		background-color: #f5f2eb;
	}

	.drawer-hero {
		padding: 0.9rem 1.15rem;
		background-color: #f7f5f0;
		border-bottom: 1px solid #e7e2d8;
	}

	.drawer-title-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.drawer-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		color: #1f1d1a;
		line-height: 1.35;
	}

	.drawer-rank {
		flex-shrink: 0;
		font-size: 0.6875rem;
		font-weight: 600;
		padding: 0.125rem 0.5rem;
		border-radius: 9999px;
		border: 1px solid;
		background-color: #fffdfa;
		text-transform: uppercase;
	}

	.drawer-title-bn {
		margin: 0.2rem 0 0;
		font-size: 0.875rem;
		color: #4f4a43;
		line-height: 1.55;
	}

	.drawer-rosary {
		margin-top: 0.55rem;
		font-size: 0.75rem;
		color: #57524b;
	}

	.drawer-body {
		flex: 1;
		overflow-y: auto;
		padding: 1rem 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}

	.drawer-section {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.section-label {
		margin: 0;
		font-size: 0.6875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #7c756c;
	}

	.summary-en {
		margin: 0;
		font-size: 0.875rem;
		color: #2c2925;
		line-height: 1.45;
	}

	.summary-bn {
		margin: 0;
		font-size: 0.8125rem;
		color: #5f5952;
		line-height: 1.6;
	}

	.displaced-box {
		margin-top: 0.35rem;
		padding: 0.5rem 0.65rem;
		background-color: #f7f5f0;
		border: 1px solid #e5e0d5;
		border-radius: 6px;
		font-size: 0.75rem;
		color: #5f5952;
	}

	.displaced-label {
		font-weight: 600;
		display: block;
		margin-bottom: 0.2rem;
	}

	.readings-list {
		display: flex;
		flex-direction: column;
		border: 1px solid #e5e0d5;
		border-radius: 6px;
		overflow: hidden;
	}

	.reading-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.5rem 0.7rem;
		background-color: #fffdfa;
		border-bottom: 1px solid #ede9e0;
	}

	.reading-row:last-child {
		border-bottom: none;
	}

	.reading-info {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.reading-type {
		font-size: 0.6875rem;
		color: #7c756c;
	}

	.reading-ref {
		font-size: 0.875rem;
		font-weight: 600;
		color: #1f1d1a;
	}

	.section-label-bn {
		font-weight: 500;
		text-transform: none;
		letter-spacing: 0;
	}

	.reading-type-bn {
		font-weight: 500;
		text-transform: none;
		letter-spacing: 0;
	}

	.reading-ref-bn {
		font-size: 0.84rem;
		line-height: 1.45;
		color: #57524b;
	}

	.reading-actions {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-shrink: 0;
	}

	.mini-btn {
		font-size: 0.7rem;
		font-weight: 500;
		padding: 0.2rem 0.45rem;
		border-radius: 4px;
		border: 1px solid #ded8cc;
		background-color: #f7f5f0;
		color: #3d3933;
		cursor: pointer;
		text-decoration: none;
	}

	.mini-btn:hover {
		background-color: #ece7dc;
	}

	.no-readings {
		margin: 0;
		font-size: 0.8125rem;
		color: #6b655e;
	}

	.inline-link {
		color: var(--vestment-accent);
		font-weight: 500;
		text-decoration: none;
		margin-left: 0.25rem;
	}

	.prayer-toggle {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.55rem 0.75rem;
		background-color: #f7f5f0;
		border: 1px solid #e5e0d5;
		border-radius: 6px;
		font-size: 0.8125rem;
		color: #1f1d1a;
		cursor: pointer;
		text-align: left;
	}

	.prayer-toggle-bn {
		color: #5f5952;
		font-size: 0.75rem;
	}

	.prayer-content {
		padding: 0.75rem;
		border: 1px solid #e5e0d5;
		border-radius: 6px;
		background-color: #fffdfa;
		font-size: 0.8125rem;
		line-height: 1.6;
		color: #2c2925;
	}

	.prayer-content :global(h3) {
		margin: 0.5rem 0 0.25rem;
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #7c756c;
	}

	.prayer-content :global(h3:first-child) {
		margin-top: 0;
	}

	.prayer-content :global(p) {
		margin: 0.35rem 0;
	}

	.drawer-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.75rem 1.15rem;
		border-top: 1px solid #e7e2d8;
		background-color: #f7f5f0;
	}

	.footer-link {
		font-size: 0.75rem;
		font-weight: 600;
		color: #57524b;
		text-decoration: none;
	}

	.footer-link:hover {
		color: #1f1d1a;
		text-decoration: underline;
	}

	.flashcard-btn {
		height: 32px;
		padding: 0 0.85rem;
		border-radius: 6px;
		border: 1px solid var(--vestment-accent);
		background-color: var(--vestment-accent);
		color: #fff;
		font-size: 0.8125rem;
		font-weight: 600;
		cursor: pointer;
	}

	.flashcard-btn.saved {
		background-color: #1e6b52;
		border-color: #1e6b52;
	}
</style>
