<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { SEASONS, VESTMENT_COLOR_HEX } from '$lib/liturgical/data/seasons';
	import { getPrayer, getTermGuide, type PrayerDoc } from '$lib/liturgical/content';
	import {
		RANK_LABELS,
		formatCitationBangla,
		formatDisplayDate,
		getBibleSearchUrl,
		getLiturgicalExternalLinks,
		getTestament,
		renderPrayerMarkdown,
		type PrayerLang,
		type Testament
	} from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';
	import ExternalLinksHelp from './ExternalLinksHelp.svelte';
	import PrayerInfoButton from './PrayerInfoButton.svelte';
	import DailyCatechismTab from './DailyCatechismTab.svelte';
	import DailyRosaryTab from './DailyRosaryTab.svelte';

	interface Props {
		day: LiturgicalDay | null;
		onClose: () => void;
	}

	let { day, onClose }: Props = $props();

	type PrimaryTab = 'details' | 'readings' | 'prayers' | 'rosary' | 'catechism';
	type PrayerSlotTab = 'morning' | 'midday' | 'evening' | 'night';

	function getDefaultPrayerSlot(): PrayerSlotTab {
		const hour = new Date().getHours();
		if (hour < 11) return 'morning';
		if (hour < 17) return 'midday';
		if (hour < 20) return 'evening';
		return 'night';
	}

	const PRIMARY_TABS: readonly PrimaryTab[] = [
		'details',
		'readings',
		'prayers',
		'rosary',
		'catechism'
	];
	const PRAYER_SLOT_TABS: readonly PrayerSlotTab[] = ['morning', 'midday', 'evening', 'night'];
	const PRAYER_LANGS: readonly PrayerLang[] = ['bn', 'en'];

	function readInitialParams(): {
		tab: PrimaryTab;
		slot: PrayerSlotTab;
		lang: PrayerLang;
	} {
		if (!browser) {
			return { tab: 'details', slot: getDefaultPrayerSlot(), lang: 'bn' };
		}
		const params = new URLSearchParams(window.location.search);
		const rawTab = params.get('drawerTab');
		const rawSlot = params.get('prayerSlot');
		const rawLang = params.get('prayerLang');
		return {
			tab: PRIMARY_TABS.includes(rawTab as PrimaryTab) ? (rawTab as PrimaryTab) : 'details',
			slot: PRAYER_SLOT_TABS.includes(rawSlot as PrayerSlotTab)
				? (rawSlot as PrayerSlotTab)
				: getDefaultPrayerSlot(),
			lang: PRAYER_LANGS.includes(rawLang as PrayerLang) ? (rawLang as PrayerLang) : 'bn'
		};
	}

	const initialUrlState = readInitialParams();

	let primaryTab = $state<PrimaryTab>(initialUrlState.tab);
	let prayerTab = $state<PrayerSlotTab>(initialUrlState.slot);
	let prayerLang = $state<PrayerLang>(initialUrlState.lang);
	let openPrayerSlug = $state<string | null>(null);
	let copiedKey = $state<string | null>(null);

	$effect(() => {
		if (!browser || !day) return;
		const url = new URL(window.location.href);
		const next = new URLSearchParams(url.search);
		next.set('drawerTab', primaryTab);
		next.set('prayerLang', prayerLang);
		if (primaryTab === 'prayers') {
			next.set('prayerSlot', prayerTab);
		} else {
			next.delete('prayerSlot');
		}
		const nextSearch = `?${next.toString()}`;
		if (url.search !== nextSearch) {
			void goto(`${url.pathname}${nextSearch}`, {
				replaceState: true,
				noScroll: true,
				keepFocus: true
			});
		}
	});

	function getPrayerHtml(md: string, lang: PrayerLang): string {
		return renderPrayerMarkdown(md, lang);
	}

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
			<div class="drawer-header-actions">
				<span class="drawer-rank" style="border-color: {accentHex}; color: {accentHex};">
					{rankInfo.label}
				</span>
				<button type="button" class="drawer-close" onclick={onClose} aria-label="Close drawer">
					&times;
				</button>
			</div>
		</header>

		<!-- Primary Tabs: Details | Readings | Prayers -->
		<nav class="primary-tabs" role="tablist" aria-label="Day content">
			<button
				type="button"
				role="tab"
				class="primary-tab"
				class:active={primaryTab === 'details'}
				aria-selected={primaryTab === 'details'}
				onclick={() => (primaryTab = 'details')}
			>
				Details
			</button>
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
			<button
				type="button"
				role="tab"
				class="primary-tab"
				class:active={primaryTab === 'rosary'}
				aria-selected={primaryTab === 'rosary'}
				onclick={() => (primaryTab = 'rosary')}
			>
				Rosary
			</button>
			<button
				type="button"
				role="tab"
				class="primary-tab"
				class:active={primaryTab === 'catechism'}
				aria-selected={primaryTab === 'catechism'}
				onclick={() => (primaryTab = 'catechism')}
			>
				Catechism
			</button>
		</nav>

		<!-- Scrollable Content -->
		<div class="drawer-body">
			{#if primaryTab === 'details'}
				<section class="details-section">
					<div class="details-heading">
						<h2 class="drawer-title">{day.celebration.title_en}</h2>
						<p class="drawer-title-bn" lang="bn">{day.celebration.title_bn}</p>
					</div>

					<div class="details-summary-block">
						<p class="drawer-summary">{day.celebration.one_liner_en ?? seasonMeta.theme_en}</p>
						<p class="details-summary-bn" lang="bn">
							{day.celebration.one_liner_bn ?? seasonMeta.theme_bn}
						</p>
					</div>

					<div class="hero-meta-bar">
						<span class="hero-meta-text">{heroMetaLine}</span>
					</div>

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
				</section>
			{:else if primaryTab === 'readings'}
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
			{:else if primaryTab === 'prayers'}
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
									<div class="special-prayer-row">
										<button
											type="button"
											class="special-prayer-btn"
											aria-expanded={spOpen}
											onclick={() => (openPrayerSlug = spOpen ? null : `sp:${sp.slug}`)}
										>
											<span>Feast / Devotion Prayer: <strong>{sp.title_en}</strong></span>
											<span class="chevron">{spOpen ? '▾' : '▸'}</span>
										</button>
										<PrayerInfoButton prayer={sp} defaultLang={prayerLang} />
									</div>
									{#if spOpen}
										<div class="prayer-content special-prayer-content" lang={prayerLang}>
											{@html getPrayerHtml(sp.body, prayerLang)}
											{#if prayerLang === 'en' && sp.source_en}
												<p class="prayer-source">Source: {sp.source_en}</p>
											{:else if prayerLang === 'bn' && sp.source_bn}
												<p class="prayer-source" lang="bn">সূত্র: {sp.source_bn}</p>
											{:else if sp.source_en || sp.source_bn}
												<p class="prayer-source">
													{#if sp.source_en}
														<span>Source: {sp.source_en}</span>
													{/if}
													{#if sp.source_bn}
														<span lang="bn">সূত্র: {sp.source_bn}</span>
													{/if}
												</p>
											{/if}
										</div>
									{/if}
								{/each}
							</div>
						{/if}
					</div>
				{/if}

				<!-- Prayer slot underline tabs + language toggle -->
				<div class="prayer-toolbar">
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

					<div class="lang-toggle" role="group" aria-label="Prayer language">
						<button
							type="button"
							class="lang-btn"
							class:active={prayerLang === 'bn'}
							aria-pressed={prayerLang === 'bn'}
							lang="bn"
							onclick={() => (prayerLang = 'bn')}
						>
							বাংলা
						</button>
						<button
							type="button"
							class="lang-btn"
							class:active={prayerLang === 'en'}
							aria-pressed={prayerLang === 'en'}
							onclick={() => (prayerLang = 'en')}
						>
							English
						</button>
					</div>
				</div>

				<!-- Clean two-line prayer rows -->
				<div class="prayers-list">
					{#each displayedPrayers as doc (doc.slug)}
						{@const isOpen = openPrayerSlug === doc.slug}
						<div class="prayer-item">
							<div class="prayer-row-wrap">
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
								<PrayerInfoButton prayer={doc} defaultLang={prayerLang} />
							</div>

							{#if isOpen}
								<div class="prayer-content" lang={prayerLang}>
									{@html getPrayerHtml(doc.body, prayerLang)}
									{#if prayerLang === 'en' && doc.source_en}
										<p class="prayer-source">Source: {doc.source_en}</p>
									{:else if prayerLang === 'bn' && doc.source_bn}
										<p class="prayer-source" lang="bn">সূত্র: {doc.source_bn}</p>
									{:else if doc.source_en || doc.source_bn}
										<p class="prayer-source">
											{#if doc.source_en}
												<span>Source: {doc.source_en}</span>
											{/if}
											{#if doc.source_bn}
												<span lang="bn">সূত্র: {doc.source_bn}</span>
											{/if}
										</p>
									{/if}
								</div>
							{/if}
						</div>
					{/each}
				</div>

				<a href="/faith/daily-prayer" class="quiet-cta">
					Open full Daily Prayer library &rarr;
				</a>
			{:else if primaryTab === 'rosary'}
				<DailyRosaryTab {day} {prayerLang} onChangeLang={(lang) => (prayerLang = lang)} />
			{:else if primaryTab === 'catechism'}
				<DailyCatechismTab onNavigate={onClose} />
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
		width: min(100vw, 720px);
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

	.drawer-header-actions {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		flex-shrink: 0;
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

	/* Details Tab */
	.details-section {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}

	.details-heading {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.drawer-title {
		margin: 0;
		font-size: 1.2rem;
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
		margin: 0;
		font-size: 0.95rem;
		color: #4f4a43;
		line-height: 1.5;
	}

	.details-summary-block {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		padding-bottom: 0.85rem;
		border-bottom: 1px solid #ede9e0;
	}

	.drawer-summary {
		margin: 0;
		font-size: 0.875rem;
		color: #3d3933;
		line-height: 1.5;
	}

	.details-summary-bn {
		margin: 0;
		font-size: 0.82rem;
		color: #5f5952;
		line-height: 1.55;
	}

	.hero-meta-bar {
		padding: 0.55rem 0.8rem;
		background-color: #f8f5ef;
		border-left: 3px solid var(--vestment-accent);
		border-radius: 4px;
	}

	.hero-meta-text {
		font-size: 0.8rem;
		color: #4f4a43;
		line-height: 1.45;
	}

	.facts-list {
		margin: 0;
		border: 1px solid #e5e0d5;
		border-radius: 8px;
		overflow: hidden;
		background-color: #fffdfa;
	}

	.fact-row {
		display: grid;
		grid-template-columns: 160px 1fr;
		gap: 0.75rem;
		padding: 0.65rem 0.85rem;
		font-size: 0.8125rem;
		line-height: 1.45;
		border-bottom: 1px solid #ede9e0;
	}

	.fact-row:last-child {
		border-bottom: none;
	}

	.fact-row dt {
		color: #6b655e;
		font-weight: 500;
	}

	.fact-row dd {
		margin: 0;
		color: #1f1d1a;
		font-weight: 500;
	}

	.fact-note {
		display: block;
		margin-top: 0.15rem;
		font-size: 0.74rem;
		font-weight: 400;
		color: #6b655e;
	}

	.displaced-line {
		padding: 0.65rem 0.85rem;
		background-color: #f8f5ef;
		border: 1px solid #e5e0d5;
		border-radius: 6px;
		font-size: 0.78rem;
		color: #4f4a43;
		line-height: 1.45;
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
	.prayer-toolbar {
		flex-shrink: 0;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 0.75rem;
		border-bottom: 1px solid #ede9e0;
		padding-bottom: 0;
	}

	.slot-tabs {
		display: flex;
		gap: 1rem;
		overflow-x: auto;
	}

	.slot-tab {
		border: none;
		background: none;
		padding: 0.35rem 0.05rem 0.55rem;
		font-size: 0.85rem;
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
		border-bottom-color: var(--vestment-accent);
	}

	.lang-toggle {
		flex-shrink: 0;
		display: inline-flex;
		padding: 2px;
		margin-bottom: 0.35rem;
		background-color: #f3efe7;
		border: 1px solid #e2dccf;
		border-radius: 6px;
	}

	.lang-btn {
		border: none;
		background: transparent;
		padding: 0.22rem 0.65rem;
		font-size: 0.78rem;
		font-weight: 500;
		color: #5f5952;
		border-radius: 4px;
		cursor: pointer;
		white-space: nowrap;
	}

	.lang-btn:hover {
		color: #1f1d1a;
	}

	.lang-btn.active {
		background-color: #fffdfa;
		color: #1f1d1a;
		font-weight: 600;
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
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

	.special-prayer-row {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}

	.special-prayer-btn {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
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
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		border: 1px solid #e5e0d5;
		border-radius: 8px;
	}

	.prayer-item + .prayer-item {
		border-top: 1px solid #ede9e0;
	}

	.prayer-row-wrap {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding-right: 0.75rem;
		background-color: #fffdfa;
		border-radius: 8px;
	}

	.prayer-row-wrap:hover {
		background-color: #faf8f3;
	}

	.prayer-row {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.75rem 0.5rem 0.75rem 1rem;
		background: transparent;
		border: none;
		cursor: pointer;
		text-align: left;
	}

	.prayer-text {
		display: flex;
		flex-direction: column;
		gap: 0.12rem;
		min-width: 0;
	}

	.prayer-en {
		font-size: 0.95rem;
		font-weight: 600;
		color: #1f1d1a;
		line-height: 1.35;
	}

	.prayer-bn {
		font-size: 0.875rem;
		color: #6b655e;
		line-height: 1.45;
	}

	.chevron {
		font-size: 0.85rem;
		color: #7c756c;
		flex-shrink: 0;
	}

	.prayer-content {
		padding: 1rem 1.25rem;
		border-top: 1px solid #ede9e0;
		background-color: #faf8f3;
		font-size: 1rem;
		line-height: 1.75;
		color: #24211e;
	}

	.prayer-content[lang='bn'] {
		font-size: 1.0625rem;
		line-height: 1.9;
	}

	.prayer-content :global(h3) {
		margin: 0.75rem 0 0.35rem;
		font-size: 0.78rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #7c756c;
	}

	.prayer-content :global(h3:first-child) {
		margin-top: 0;
	}

	.prayer-content :global(p) {
		margin: 1rem 0;
	}

	.prayer-content :global(p:first-child) {
		margin-top: 0;
	}

	.prayer-content :global(p:last-child) {
		margin-bottom: 0;
	}

	.prayer-content :global(ol),
	.prayer-content :global(ul) {
		margin: 0.65rem 0;
		padding-left: 1.5rem;
	}

	.prayer-content :global(li) {
		margin: 0.55rem 0;
	}

	.prayer-source {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0.85rem 0 0;
		padding-top: 0.6rem;
		border-top: 1px solid #e9e4d9;
		font-size: 0.78rem;
		color: #6b655e;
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
