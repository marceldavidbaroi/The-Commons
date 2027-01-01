<script lang="ts">
	import { SEASONS, VESTMENT_COLOR_HEX } from '$lib/liturgical/data/seasons';
	import { getPrayer, getTermGuide, type PrayerDoc } from '$lib/liturgical/content';
	import {
		RANK_LABELS,
		formatCitationBangla,
		formatDisplayDate,
		getBibleSearchUrl,
		getLiturgicalExternalLinks,
		getTestament,
		renderLiturgicalMarkdown,
		type Testament
	} from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';
	import ExternalLinksHelp from './ExternalLinksHelp.svelte';

	interface Props {
		day: LiturgicalDay | null;
		onClose: () => void;
	}

	let { day, onClose }: Props = $props();

	let copiedKey = $state<string | null>(null);
	let openPrayerSlug = $state<string | null>(null);

	const PSALTER_ROMAN: Record<number, string> = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };

	const seasonMeta = $derived(day ? SEASONS[day.season] : null);
	const accentHex = $derived(day ? VESTMENT_COLOR_HEX[day.celebration.color] : '#1E6B52');
	const rankInfo = $derived(day ? RANK_LABELS[day.celebration.rank] : null);
	const lectioGuide = $derived(getTermGuide('lectio-divina'));
	const externalLinks = $derived(day ? getLiturgicalExternalLinks(day.date) : []);

	const infoChips = $derived.by(() => {
		if (!day) return [];
		const chips: Array<{
			label: string;
			tone: 'neutral' | 'positive' | 'muted' | 'warn' | 'accent';
			title?: string;
		}> = [
			{
				label: `Psalter Week ${PSALTER_ROMAN[day.psalterWeek] ?? day.psalterWeek}`,
				tone: 'neutral'
			},
			{
				label: day.massRules.gloria ? 'Gloria' : 'No Gloria',
				tone: day.massRules.gloria ? 'positive' : 'muted'
			}
		];

		if (day.massRules.creed) {
			chips.push({ label: 'Creed', tone: 'positive' });
		}

		chips.push({
			label: day.massRules.acclamation === 'alleluia' ? 'Alleluia' : 'No Alleluia',
			tone: day.massRules.acclamation === 'alleluia' ? 'positive' : 'muted'
		});

		if (day.observances.fasting === 'fast_and_abstain') {
			chips.push({ label: 'Fast & Abstain', tone: 'warn' });
		} else if (day.observances.fasting === 'abstain') {
			chips.push({ label: 'Abstain', tone: 'warn' });
		} else if (day.observances.abstinenceDispensed) {
			chips.push({
				label: 'Abstinence Lifted',
				tone: 'positive',
				title: 'Solemnity on Friday lifts Friday abstinence'
			});
		}

		if (day.observances.isHolyDayOfObligation) {
			chips.push({
				label: 'HDO',
				tone: 'accent',
				title: day.observances.isRegionalTransferable
					? 'Holy Day of Obligation (local bishops’ conference may transfer or dispense)'
					: 'Holy Day of Obligation'
			});
		}

		if (day.observances.octaveDay) {
			chips.push({ label: `Octave Day ${day.observances.octaveDay}`, tone: 'accent' });
		}

		return chips;
	});

	const todayPrayers = $derived.by(() => {
		if (!day) return [];
		const list: Array<{ doc: PrayerDoc; tag: string }> = [];
		const seen = new Set<string>();

		const add = (slug: string | undefined, tag: string) => {
			if (!slug || seen.has(slug)) return;
			const doc = getPrayer(slug);
			if (!doc) return;
			seen.add(slug);
			list.push({ doc, tag });
		};

		add(day.celebration.prayer_slug, 'Feast');
		for (const dev of day.devotions) {
			add(dev.prayer_slug, 'Devotion');
		}
		add(day.season === 'easter' ? 'regina-caeli' : 'angelus', 'Seasonal');

		return list;
	});

	const readingRows = $derived.by(() => {
		if (!day?.readings) return [];
		const rows: Array<{
			key: string;
			label: string;
			labelBn: string;
			ref: string;
			refBn: string;
			testament: Testament | null;
		}> = [
			{
				key: 'first',
				label: 'First Reading',
				labelBn: 'প্রথম পাঠ',
				ref: day.readings.first,
				refBn: formatCitationBangla(day.readings.first),
				testament: getTestament(day.readings.first)
			},
			{
				key: 'psalm',
				label: 'Responsorial Psalm',
				labelBn: 'গীতসংহিতা',
				ref: day.readings.psalm,
				refBn: formatCitationBangla(day.readings.psalm),
				testament: getTestament(day.readings.psalm)
			}
		];
		if (day.readings.second) {
			rows.push({
				key: 'second',
				label: 'Second Reading',
				labelBn: 'দ্বিতীয় পাঠ',
				ref: day.readings.second,
				refBn: formatCitationBangla(day.readings.second),
				testament: getTestament(day.readings.second)
			});
		}
		rows.push({
			key: 'gospel',
			label: 'Gospel',
			labelBn: 'মঙ্গলসমাচার',
			ref: day.readings.gospel,
			refBn: formatCitationBangla(day.readings.gospel),
			testament: getTestament(day.readings.gospel)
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

			<div class="drawer-monthly">
				<span>Monthly Dedication: <strong>{day.monthlyDedication.title_en}</strong></span>
				<span lang="bn" class="drawer-monthly-bn">({day.monthlyDedication.title_bn})</span>
			</div>

			<div class="info-chips-row" aria-label="Liturgical rules for today">
				{#each infoChips as chip (chip.label)}
					<span
						class="info-chip info-chip-{chip.tone}"
						title={chip.title}
					>
						{chip.label}
					</span>
				{/each}
			</div>
		</div>

		<div class="drawer-body">
			{#if day.devotions.length > 0}
				<section class="devotions-banner" aria-label="Today's Devotions">
					<h3 class="section-label">
						Today's Devotions <span class="section-label-bn" lang="bn">(আজকের ভক্তি)</span>
					</h3>
					<ul class="devotions-list">
						{#each day.devotions as dev (dev.id)}
							<li class="devotion-item">
								<div class="devotion-head">
									<span class="devotion-title">{dev.title_en}</span>
									{#if dev.progressLabel}
										<span class="devotion-progress">{dev.progressLabel}</span>
									{/if}
								</div>
								<span class="devotion-title-bn" lang="bn">{dev.title_bn}</span>
								{#if dev.note_en}
									<p class="devotion-note">{dev.note_en}</p>
								{/if}
								{#if dev.note_bn}
									<p class="devotion-note devotion-note-bn" lang="bn">{dev.note_bn}</p>
								{/if}
							</li>
						{/each}
					</ul>
				</section>
			{/if}

			<!-- 1. Today's Readings -->
			<section class="drawer-section">
				<div class="section-head-row">
					<h3 class="section-label">
						1. Today's Readings <span class="section-label-bn" lang="bn">(পাঠমালা)</span>
					</h3>
					{#if lectioGuide}
						<a href="/faith/bible-history?entry=lectio-divina" class="lectio-link">
							Lectio Divina &rarr;
						</a>
					{/if}
				</div>
				{#if readingRows.length > 0}
					<div class="readings-list">
						{#each readingRows as row (row.key)}
							<div class="reading-row">
								<div class="reading-info">
									<span class="reading-type">
										{row.label}
										<span class="reading-type-bn" lang="bn">&bull; {row.labelBn}</span>
										{#if row.testament}
											<span
												class="testament-chip"
												class:testament-ot={row.testament === 'OT'}
												class:testament-nt={row.testament === 'NT'}
											>
												{row.testament === 'OT' ? 'Old Testament' : 'New Testament'}
											</span>
										{/if}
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
						Daily readings are not yet added for this weekday.
					</p>
				{/if}
			</section>

			<!-- 2. Today's Prayers -->
			{#if todayPrayers.length > 0}
				<section class="drawer-section">
					<h3 class="section-label">
						2. Today's Prayers <span class="section-label-bn" lang="bn">(আজকের প্রার্থনা)</span>
					</h3>
					<div class="prayers-list">
						{#each todayPrayers as item (item.doc.slug)}
							{@const isOpen = openPrayerSlug === item.doc.slug}
							<div class="prayer-item">
								<button
									type="button"
									class="prayer-toggle"
									aria-expanded={isOpen}
									onclick={() =>
										(openPrayerSlug = isOpen ? null : item.doc.slug)}
								>
									<span class="prayer-toggle-left">
										<strong>{item.doc.title_en}</strong>
										<span lang="bn" class="prayer-toggle-bn">({item.doc.title_bn})</span>
									</span>
									<span class="prayer-toggle-right">
										<span class="prayer-tag">{item.tag}</span>
										<span class="chevron">{isOpen ? '▾' : '▸'}</span>
									</span>
								</button>

								{#if isOpen}
									<div class="prayer-content">
										{@html renderLiturgicalMarkdown(item.doc.body)}
									</div>
								{/if}
							</div>
						{/each}
					</div>
				</section>
			{/if}

			<!-- 3. About Today -->
			<section class="drawer-section">
				<h3 class="section-label">{todayPrayers.length > 0 ? '3.' : '2.'} About Today</h3>
				<p class="summary-en">
					{day.celebration.one_liner_en ?? seasonMeta.theme_en}
				</p>
				<p class="summary-bn" lang="bn">
					{day.celebration.one_liner_bn ?? seasonMeta.theme_bn}
				</p>

				{#if day.displaced.length > 0}
					<div class="displaced-box">
						<span class="displaced-label">Also commemorated today:</span>
						{#each day.displaced as item (item.id)}
							<div class="displaced-item">
								<span>{item.title_en}</span>
								<span class="displaced-bn" lang="bn">({item.title_bn})</span>
							</div>
						{/each}
					</div>
				{/if}
			</section>

			<!-- External References -->
			<section class="drawer-section" aria-label="External liturgical references">
				<div class="ext-head-row">
					<h3 class="section-label">
						Liturgy of the Hours &amp; Propers
						<span class="section-label-bn" lang="bn">(দিব্য প্রার্থনাক্রম)</span>
					</h3>
					<ExternalLinksHelp />
				</div>
				<div class="ext-links-row">
					{#each externalLinks as link (link.id)}
						<a
							href={link.href}
							target="_blank"
							rel="noopener noreferrer"
							class="ext-link-pill"
						>
							{link.label} &nearr;
						</a>
					{/each}
				</div>
			</section>
		</div>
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
		width: min(100vw, 600px);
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
		padding: 0.9rem clamp(1.1rem, 3vw, 1.5rem);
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
		padding: 1rem clamp(1.1rem, 3vw, 1.5rem);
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
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.drawer-monthly {
		margin-top: 0.25rem;
		font-size: 0.72rem;
		color: #6b655e;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.3rem;
	}

	.info-chips-row {
		margin-top: 0.6rem;
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
	}

	.info-chip {
		font-size: 0.6875rem;
		font-weight: 500;
		line-height: 1.1;
		padding: 0.2rem 0.48rem;
		border-radius: 9999px;
		border: 1px solid #e0dad0;
		background-color: #fffdfa;
		color: #4f4a43;
		white-space: nowrap;
	}

	.info-chip-positive {
		background-color: #edf5f1;
		border-color: #c5d8d0;
		color: #1f5140;
	}

	.info-chip-muted {
		background-color: #f1eee8;
		border-color: #ded8cc;
		color: #6e685f;
	}

	.info-chip-warn {
		background-color: #fdf2ee;
		border-color: #e8c7bc;
		color: #8a3420;
		font-weight: 600;
	}

	.info-chip-accent {
		background-color: #f5efe2;
		border-color: #dfd0b0;
		color: #6a4d1b;
		font-weight: 600;
	}

	.devotions-banner {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: 0.65rem 0.75rem;
		background-color: #f7f4ec;
		border: 1px solid #e2dacb;
		border-left: 3px solid var(--vestment-accent);
		border-radius: 6px;
	}

	.devotions-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.devotion-item {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
	}

	.devotion-item + .devotion-item {
		padding-top: 0.45rem;
		border-top: 1px solid #e6dfd2;
	}

	.devotion-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem;
		flex-wrap: wrap;
	}

	.devotion-title {
		font-size: 0.8125rem;
		font-weight: 600;
		color: #1f1d1a;
	}

	.devotion-progress {
		font-size: 0.65rem;
		font-weight: 600;
		padding: 0.1rem 0.4rem;
		border-radius: 9999px;
		background-color: #fffdfa;
		border: 1px solid #d9d1c2;
		color: #4f4a43;
	}

	.devotion-title-bn {
		font-size: 0.78rem;
		color: #57524b;
		line-height: 1.45;
	}

	.devotion-note {
		margin: 0.15rem 0 0;
		font-size: 0.74rem;
		color: #5f5952;
		line-height: 1.45;
	}

	.devotion-note-bn {
		line-height: 1.5;
	}

	.section-head-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.lectio-link {
		font-size: 0.7rem;
		font-weight: 500;
		color: #235344;
		text-decoration: none;
	}

	.lectio-link:hover {
		text-decoration: underline;
	}

	.drawer-body {
		flex: 1;
		overflow-y: auto;
		padding: 1.15rem clamp(1.1rem, 3vw, 1.5rem);
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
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
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.testament-chip {
		display: inline-flex;
		align-items: center;
		font-size: 0.625rem;
		font-weight: 600;
		line-height: 1;
		padding: 0.15rem 0.4rem;
		border-radius: 9999px;
		border: 1px solid transparent;
		letter-spacing: 0.01em;
		white-space: nowrap;
	}

	.testament-ot {
		background-color: #f5efe2;
		border-color: #e0d1b3;
		color: #6e5220;
	}

	.testament-nt {
		background-color: #eaf2ef;
		border-color: #c5d8d0;
		color: #235344;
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

	.prayers-list {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.prayer-item {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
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

	.prayer-toggle-left {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0.3rem;
		min-width: 0;
	}

	.prayer-toggle-right {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-shrink: 0;
	}

	.prayer-tag {
		font-size: 0.625rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		padding: 0.1rem 0.35rem;
		border-radius: 4px;
		background-color: #fffdfa;
		border: 1px solid #ded8cc;
		color: #6b655e;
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

	.ext-head-row {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.ext-links-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.ext-link-pill {
		font-size: 0.72rem;
		font-weight: 500;
		padding: 0.24rem 0.55rem;
		border-radius: 9999px;
		border: 1px solid #ded8cc;
		background-color: #f7f5f0;
		color: #3d3933;
		text-decoration: none;
		white-space: nowrap;
	}

	.ext-link-pill:hover {
		background-color: #ece7dc;
		color: #1f1d1a;
	}
</style>
