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

	type PrimaryTab = 'readings' | 'prayers';
	type PrayerSlotTab = 'morning' | 'midday' | 'evening' | 'night';

	function getDefaultPrayerSlot(): PrayerSlotTab {
		const hour = new Date().getHours();
		if (hour < 11) return 'morning';
		if (hour < 17) return 'midday';
		if (hour < 20) return 'evening';
		return 'night';
	}

	let primaryTab = $state<PrimaryTab>('readings');
	let prayerTab = $state<PrayerSlotTab>(getDefaultPrayerSlot());
	let detailsOpen = $state(false);
	let openPrayerSlug = $state<string | null>(null);
	let copiedKey = $state<string | null>(null);

	const PSALTER_ROMAN: Record<number, string> = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
	const PRAYER_TABS: Array<{ id: PrayerSlotTab; label: string }> = [
		{ id: 'morning', label: 'Morning' },
		{ id: 'midday', label: 'Midday' },
		{ id: 'evening', label: 'Evening' },
		{ id: 'night', label: 'Night' }
	];

	const seasonMeta = $derived(day ? SEASONS[day.season] : null);
	const accentHex = $derived(day ? VESTMENT_COLOR_HEX[day.celebration.color] : '#1E6B52');
	const rankInfo = $derived(day ? RANK_LABELS[day.celebration.rank] : null);
	const lectioGuide = $derived(getTermGuide('lectio-divina'));
	const externalLinks = $derived(day ? getLiturgicalExternalLinks(day.date) : []);

	const heroMetaLine = $derived.by(() => {
		if (!day) return '';
		const parts: string[] = [`Rosary: ${day.rosary.name_en}`];
		if (day.observances.fasting === 'fast_and_abstain') parts.push('Fast & Abstain');
		else if (day.observances.fasting === 'abstain') parts.push('Abstain');
		if (day.observances.isFirstFriday) parts.push('First Friday');
		if (day.observances.isFirstSaturday) parts.push('First Saturday');
		if (day.observances.octaveDay) parts.push(`Octave Day ${day.observances.octaveDay}`);
		return parts.join(' · ');
	});

	const detailFacts = $derived.by(() => {
		if (!day) return [];
		const facts: Array<{ label: string; value: string; note?: string }> = [
			{
				label: 'Psalter Week',
				value: `Week ${PSALTER_ROMAN[day.psalterWeek] ?? day.psalterWeek}`
			},
			{
				label: 'Mass Parts',
				value: [
					day.massRules.gloria ? 'Gloria' : 'No Gloria',
					day.massRules.creed ? 'Creed' : null,
					day.massRules.acclamation === 'alleluia' ? 'Alleluia' : 'No Alleluia'
				]
					.filter(Boolean)
					.join(' · ')
			},
			{
				label: 'Monthly Dedication',
				value: `${day.monthlyDedication.title_en} (${day.monthlyDedication.title_bn})`
			}
		];

		if (day.observances.isHolyDayOfObligation) {
			facts.push({
				label: 'Obligation',
				value: 'Holy Day of Obligation',
				note: day.observances.isRegionalTransferable
					? 'Local bishops’ conference may transfer or dispense.'
					: undefined
			});
		}

		if (day.observances.abstinenceDispensed) {
			facts.push({
				label: 'Abstinence',
				value: 'Lifted today (Friday Solemnity)'
			});
		}

		return facts;
	});

	const specialPrayers = $derived.by(() => {
		if (!day) return [];
		const list: PrayerDoc[] = [];
		const seen = new Set<string>();
		const add = (slug: string | undefined) => {
			if (!slug || seen.has(slug)) return;
			const doc = getPrayer(slug);
			if (!doc) return;
			seen.add(slug);
			list.push(doc);
		};
		add(day.celebration.prayer_slug);
		for (const dev of day.devotions) {
			add(dev.prayer_slug);
		}
		return list;
	});

	const displayedPrayers = $derived.by(() => {
		if (!day) return [];
		const seasonalSlug = day.season === 'easter' ? 'regina-caeli' : 'angelus';
		const slotSlugs: Record<PrayerSlotTab, string[]> = {
			morning: ['morning-offering', 'guardian-angel', 'benedictus'],
			midday: [seasonalSlug, 'divine-mercy-chaplet'],
			evening: ['magnificat', seasonalSlug],
			night: ['examination-of-conscience', 'act-of-contrition', 'nunc-dimittis', 'salve-regina']
		};

		const list: PrayerDoc[] = [];
		const seen = new Set<string>();
		for (const slug of slotSlugs[prayerTab]) {
			if (seen.has(slug)) continue;
			const doc = getPrayer(slug);
			if (!doc) continue;
			seen.add(slug);
			list.push(doc);
		}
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
				labelBn: 'সামসঙ্গীত',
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
	<div class="drawer-backdrop" role="presentation" onclick={onClose}></div>

	<aside
		class="drawer-panel"
		style="--vestment-accent: {accentHex};"
		aria-label="Liturgical Day Details"
	>
		<!-- Header -->
		<header class="drawer-header">
			<div class="drawer-header-meta">
				<span class="drawer-date">{formatDisplayDate(day.date)}</span>
				<span class="drawer-cycle">
					{seasonMeta.name_en} &middot; Year {day.sundayCycle} &middot; Cycle {day.weekdayCycle}
				</span>
			</div>
			<button type="button" class="drawer-close" onclick={onClose} aria-label="Close drawer">
				&times;
			</button>
		</header>

		<!-- Calm Hero -->
		<div class="drawer-hero">
			<div class="drawer-title-row">
				<h2 class="drawer-title">{day.celebration.title_en}</h2>
				<span class="drawer-rank" style="border-color: {accentHex}; color: {accentHex};">
					{rankInfo.label}
				</span>
			</div>
			<p class="drawer-title-bn" lang="bn">{day.celebration.title_bn}</p>
			<p class="drawer-summary">{day.celebration.one_liner_en ?? seasonMeta.theme_en}</p>

			<div class="hero-meta-bar">
				<span class="hero-meta-text">{heroMetaLine}</span>
				<button
					type="button"
					class="details-toggle"
					aria-expanded={detailsOpen}
					onclick={() => (detailsOpen = !detailsOpen)}
				>
					Details {detailsOpen ? '▴' : '▾'}
				</button>
			</div>

			{#if detailsOpen}
				<div class="details-panel">
					<p class="details-summary-bn" lang="bn">
						{day.celebration.one_liner_bn ?? seasonMeta.theme_bn}
					</p>
					<dl class="facts-list">
						{#each detailFacts as fact (fact.label)}
							<div class="fact-row">
								<dt>{fact.label}</dt>
								<dd>
									{fact.value}
									{#if fact.note}
										<span class="fact-note">{fact.note}</span>
									{/if}
								</dd>
							</div>
						{/each}
					</dl>
					{#if day.displaced.length > 0}
						<div class="displaced-line">
							<strong>Also commemorated:</strong>
							{day.displaced.map((d) => d.title_en).join(', ')}
						</div>
					{/if}
				</div>
			{/if}
		</div>

		<!-- Primary Tabs: Readings | Prayers -->
		<nav class="primary-tabs" role="tablist" aria-label="Day content">
			<button
				type="button"
				role="tab"
				class="primary-tab"
				class:active={primaryTab === 'readings'}
				aria-selected={primaryTab === 'readings'}
				onclick={() => (primaryTab = 'readings')}
			>
				Readings
			</button>
			<button
				type="button"
				role="tab"
				class="primary-tab"
				class:active={primaryTab === 'prayers'}
				aria-selected={primaryTab === 'prayers'}
				onclick={() => (primaryTab = 'prayers')}
			>
				Prayers
			</button>
		</nav>

		<!-- Scrollable Content -->
		<div class="drawer-body">
			{#if primaryTab === 'readings'}
				{#if readingRows.length > 0}
					<div class="readings-list">
						{#each readingRows as row (row.key)}
							<div class="reading-row">
								<div class="reading-info">
									<span class="reading-type">
										{row.label} &middot; <span lang="bn">{row.labelBn}</span>
										{#if row.testament}
											&middot; <span class="testament-label">{row.testament}</span>
										{/if}
									</span>
									<span class="reading-ref">{row.ref}</span>
									<span class="reading-ref-bn" lang="bn">{row.refBn}</span>
								</div>
								<div class="reading-actions">
									<button
										type="button"
										class="action-btn"
										onclick={() => copyCitation(row.key, row.ref)}
									>
										{copiedKey === row.key ? 'Copied' : 'Copy'}
									</button>
									<a
										href={getBibleSearchUrl(row.ref)}
										target="_blank"
										rel="noopener noreferrer"
										class="action-btn"
									>
										Bible &nearr;
									</a>
								</div>
							</div>
						{/each}
					</div>
				{:else}
					<p class="empty-text">Daily readings are not yet added for this weekday.</p>
				{/if}

				{#if lectioGuide}
					<a href="/faith/bible-history?entry=lectio-divina" class="quiet-cta">
						Pray these readings with Lectio Divina &rarr;
					</a>
				{/if}
			{:else}
				<!-- Active devotions & feast prayer (pinned for the whole day) -->
				{#if day.devotions.length > 0 || specialPrayers.length > 0}
					<div class="devotions-note">
						{#each day.devotions as dev (dev.id)}
							<div class="devotion-line">
								<span class="devotion-title">
									{dev.title_en}
									{#if dev.progressLabel}
										<span class="devotion-progress">{dev.progressLabel}</span>
									{/if}
								</span>
								<span class="devotion-bn" lang="bn">{dev.title_bn}</span>
								{#if dev.note_en}
									<span class="devotion-desc">{dev.note_en}</span>
								{/if}
							</div>
						{/each}

						{#if specialPrayers.length > 0}
							<div class="special-prayers">
								{#each specialPrayers as sp (sp.slug)}
									{@const spOpen = openPrayerSlug === `sp:${sp.slug}`}
									<button
										type="button"
										class="special-prayer-btn"
										aria-expanded={spOpen}
										onclick={() => (openPrayerSlug = spOpen ? null : `sp:${sp.slug}`)}
									>
										<span>Feast / Devotion Prayer: <strong>{sp.title_en}</strong></span>
										<span class="chevron">{spOpen ? '▾' : '▸'}</span>
									</button>
									{#if spOpen}
										<div class="prayer-content special-prayer-content">
											{@html renderLiturgicalMarkdown(sp.body)}
										</div>
									{/if}
								{/each}
							</div>
						{/if}
					</div>
				{/if}

				<!-- Prayer slot underline tabs -->
				<div class="slot-tabs" role="tablist" aria-label="Prayer time of day">
					{#each PRAYER_TABS as tab (tab.id)}
						<button
							type="button"
							role="tab"
							class="slot-tab"
							class:active={prayerTab === tab.id}
							aria-selected={prayerTab === tab.id}
							onclick={() => {
								prayerTab = tab.id;
								openPrayerSlug = null;
							}}
						>
							{tab.label}
						</button>
					{/each}
				</div>

				<!-- Clean two-line prayer rows -->
				<div class="prayers-list">
					{#each displayedPrayers as doc (doc.slug)}
						{@const isOpen = openPrayerSlug === doc.slug}
						<div class="prayer-item">
							<button
								type="button"
								class="prayer-row"
								aria-expanded={isOpen}
								onclick={() => (openPrayerSlug = isOpen ? null : doc.slug)}
							>
								<span class="prayer-text">
									<span class="prayer-en">{doc.title_en}</span>
									<span class="prayer-bn" lang="bn">{doc.title_bn}</span>
								</span>
								<span class="chevron">{isOpen ? '▾' : '▸'}</span>
							</button>

							{#if isOpen}
								<div class="prayer-content">
									{@html renderLiturgicalMarkdown(doc.body)}
								</div>
							{/if}
						</div>
					{/each}
				</div>

				<a href="/faith/daily-prayer" class="quiet-cta">
					Open full Daily Prayer library &rarr;
				</a>
			{/if}
		</div>

		<!-- Quiet External References Footer -->
		<footer class="drawer-footer" aria-label="External liturgical references">
			<div class="footer-head">
				<span class="footer-label">Full Liturgy &amp; Propers</span>
				<ExternalLinksHelp />
			</div>
			<div class="footer-links">
				{#each externalLinks as link (link.id)}
					<a
						href={link.href}
						target="_blank"
						rel="noopener noreferrer"
						class="footer-link"
					>
						{link.label} &nearr;
					</a>
				{/each}
			</div>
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
		width: min(100vw, 560px);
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
		padding: 0.85rem clamp(1.1rem, 3vw, 1.4rem);
		border-bottom: 1px solid #ece7dc;
	}

	.drawer-header-meta {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
	}

	.drawer-date {
		font-size: 0.8125rem;
		font-weight: 600;
		color: #1f1d1a;
	}

	.drawer-cycle {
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

	/* Hero */
	.drawer-hero {
		padding: 0.95rem clamp(1.1rem, 3vw, 1.4rem) 0.85rem;
		background-color: #f8f5ef;
	}

	.drawer-title-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.drawer-title {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 650;
		color: #1f1d1a;
		line-height: 1.3;
	}

	.drawer-rank {
		flex-shrink: 0;
		font-size: 0.65rem;
		font-weight: 600;
		padding: 0.14rem 0.5rem;
		border-radius: 9999px;
		border: 1px solid;
		background-color: #fffdfa;
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	.drawer-title-bn {
		margin: 0.15rem 0 0;
		font-size: 0.875rem;
		color: #4f4a43;
		line-height: 1.5;
	}

	.drawer-summary {
		margin: 0.45rem 0 0;
		font-size: 0.8125rem;
		color: #57524b;
		line-height: 1.45;
	}

	.hero-meta-bar {
		margin-top: 0.6rem;
		padding-top: 0.5rem;
		border-top: 1px solid #e7e1d5;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.hero-meta-text {
		font-size: 0.75rem;
		color: #5f5952;
		line-height: 1.4;
	}

	.details-toggle {
		flex-shrink: 0;
		border: none;
		background: none;
		padding: 0;
		font-size: 0.73rem;
		font-weight: 600;
		color: #235344;
		cursor: pointer;
		white-space: nowrap;
	}

	.details-toggle:hover {
		text-decoration: underline;
	}

	.details-panel {
		margin-top: 0.6rem;
		padding: 0.65rem 0.75rem;
		background-color: #fffdfa;
		border: 1px solid #e5e0d5;
		border-radius: 6px;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.details-summary-bn {
		margin: 0;
		font-size: 0.78rem;
		color: #57524b;
		line-height: 1.5;
	}

	.facts-list {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.fact-row {
		display: grid;
		grid-template-columns: 120px 1fr;
		gap: 0.5rem;
		font-size: 0.74rem;
		line-height: 1.4;
	}

	.fact-row dt {
		color: #7c756c;
		font-weight: 500;
	}

	.fact-row dd {
		margin: 0;
		color: #2c2925;
	}

	.fact-note {
		display: block;
		font-size: 0.7rem;
		color: #6b655e;
	}

	.displaced-line {
		padding-top: 0.35rem;
		border-top: 1px solid #ede9e0;
		font-size: 0.73rem;
		color: #5f5952;
	}

	/* Primary Tabs */
	.primary-tabs {
		display: flex;
		gap: 1.25rem;
		padding: 0 clamp(1.1rem, 3vw, 1.4rem);
		background-color: #f8f5ef;
		border-bottom: 1px solid #e5e0d5;
	}

	.primary-tab {
		position: relative;
		border: none;
		background: none;
		padding: 0.6rem 0.1rem;
		font-size: 0.85rem;
		font-weight: 600;
		color: #6b655e;
		cursor: pointer;
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
	}

	.primary-tab:hover {
		color: #1f1d1a;
	}

	.primary-tab.active {
		color: #1f1d1a;
		border-bottom-color: var(--vestment-accent);
	}

	/* Body */
	.drawer-body {
		flex: 1;
		overflow-y: auto;
		padding: 1rem clamp(1.1rem, 3vw, 1.4rem);
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}

	/* Readings */
	.readings-list {
		display: flex;
		flex-direction: column;
		border: 1px solid #e5e0d5;
		border-radius: 8px;
		overflow: hidden;
	}

	.reading-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.65rem 0.85rem;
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
		gap: 0.1rem;
	}

	.reading-type {
		font-size: 0.72rem;
		color: #7c756c;
	}

	.testament-label {
		font-weight: 600;
		color: #5f5952;
	}

	.reading-ref {
		font-size: 0.9rem;
		font-weight: 600;
		color: #1f1d1a;
	}

	.reading-ref-bn {
		font-size: 0.82rem;
		color: #57524b;
		line-height: 1.4;
	}

	.reading-actions {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-shrink: 0;
	}

	.action-btn {
		font-size: 0.72rem;
		font-weight: 500;
		padding: 0.25rem 0.5rem;
		border-radius: 5px;
		border: 1px solid #ded8cc;
		background-color: #f7f5f0;
		color: #3d3933;
		cursor: pointer;
		text-decoration: none;
		white-space: nowrap;
	}

	.action-btn:hover {
		background-color: #ece7dc;
	}

	.empty-text {
		margin: 0;
		font-size: 0.8125rem;
		color: #6b655e;
	}

	/* Prayers */
	.slot-tabs {
		display: flex;
		gap: 0.9rem;
		border-bottom: 1px solid #ede9e0;
		overflow-x: auto;
	}

	.slot-tab {
		border: none;
		background: none;
		padding: 0.3rem 0.05rem 0.45rem;
		font-size: 0.78rem;
		font-weight: 500;
		color: #6b655e;
		cursor: pointer;
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
		white-space: nowrap;
	}

	.slot-tab:hover {
		color: #1f1d1a;
	}

	.slot-tab.active {
		font-weight: 650;
		color: #1f1d1a;
		border-bottom-color: #1f1d1a;
	}

	.devotions-note {
		padding: 0.6rem 0.75rem;
		background-color: #f8f5ef;
		border-left: 3px solid var(--vestment-accent);
		border-radius: 4px;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.devotion-line {
		display: flex;
		flex-direction: column;
		gap: 0.08rem;
	}

	.devotion-title {
		font-size: 0.8125rem;
		font-weight: 600;
		color: #1f1d1a;
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
	}

	.devotion-progress {
		font-size: 0.68rem;
		font-weight: 600;
		color: #57524b;
	}

	.devotion-bn {
		font-size: 0.76rem;
		color: #57524b;
	}

	.devotion-desc {
		font-size: 0.74rem;
		color: #6b655e;
		line-height: 1.4;
	}

	.special-prayers {
		margin-top: 0.25rem;
		padding-top: 0.35rem;
		border-top: 1px solid #e6dfd2;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.special-prayer-btn {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		width: 100%;
		padding: 0.25rem 0;
		border: none;
		background: none;
		font-size: 0.78rem;
		color: #2c2925;
		cursor: pointer;
		text-align: left;
	}

	.special-prayer-btn:hover {
		color: #1f1d1a;
	}

	.special-prayer-content {
		border: 1px solid #e5e0d5;
		border-radius: 6px;
		background-color: #fffdfa;
	}

	.prayers-list {
		display: flex;
		flex-direction: column;
		border: 1px solid #e5e0d5;
		border-radius: 8px;
		overflow: hidden;
	}

	.prayer-item + .prayer-item {
		border-top: 1px solid #ede9e0;
	}

	.prayer-row {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.65rem 0.85rem;
		background-color: #fffdfa;
		border: none;
		cursor: pointer;
		text-align: left;
	}

	.prayer-row:hover {
		background-color: #faf8f3;
	}

	.prayer-text {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
	}

	.prayer-en {
		font-size: 0.875rem;
		font-weight: 600;
		color: #1f1d1a;
		line-height: 1.3;
	}

	.prayer-bn {
		font-size: 0.78rem;
		color: #6b655e;
		line-height: 1.4;
	}

	.chevron {
		font-size: 0.8rem;
		color: #7c756c;
		flex-shrink: 0;
	}

	.prayer-content {
		padding: 0.75rem 0.9rem;
		border-top: 1px solid #ede9e0;
		background-color: #faf8f3;
		font-size: 0.8125rem;
		line-height: 1.65;
		color: #2c2925;
	}

	.prayer-content :global(h3) {
		margin: 0.6rem 0 0.25rem;
		font-size: 0.72rem;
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

	.quiet-cta {
		align-self: flex-start;
		font-size: 0.78rem;
		font-weight: 600;
		color: #235344;
		text-decoration: none;
	}

	.quiet-cta:hover {
		text-decoration: underline;
	}

	/* Quiet Footer */
	.drawer-footer {
		padding: 0.7rem clamp(1.1rem, 3vw, 1.4rem);
		border-top: 1px solid #e5e0d5;
		background-color: #f8f5ef;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.footer-head {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.footer-label {
		font-size: 0.6875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #6b655e;
	}

	.footer-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
	}

	.footer-link {
		font-size: 0.74rem;
		font-weight: 500;
		color: #4f4a43;
		text-decoration: none;
		white-space: nowrap;
	}

	.footer-link:hover {
		color: #1f1d1a;
		text-decoration: underline;
	}
</style>
