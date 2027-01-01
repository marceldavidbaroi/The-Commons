<script lang="ts">
	import { SEASONS, VESTMENT_COLOR_HEX } from '$lib/liturgical/data/seasons';
	import { getPrayer, type PrayerDoc } from '$lib/liturgical/content';
	import {
		formatDisplayDate,
		getLiturgicalExternalLinks,
		renderPrayerMarkdown,
		type PrayerLang
	} from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';
	import ExternalLinksHelp from './ExternalLinksHelp.svelte';
	import PrayerInfoButton from './PrayerInfoButton.svelte';

	interface Props {
		day: LiturgicalDay;
		onOpenLibraryPrayer: (slug: string) => void;
		onOpenReadings: () => void;
	}

	let { day, onOpenLibraryPrayer, onOpenReadings }: Props = $props();

	let openKey = $state<string | null>(null);
	let prayerLang = $state<PrayerLang>('bn');

	const PSALTER_ROMAN: Record<number, string> = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
	const seasonMeta = $derived(SEASONS[day.season]);
	const accentHex = $derived(VESTMENT_COLOR_HEX[day.celebration.color]);
	const seasonalSlug = $derived(day.season === 'easter' ? 'regina-caeli' : 'angelus');
	const externalLinks = $derived(getLiturgicalExternalLinks(day.date));

	const statusChips = $derived.by(() => {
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

		if (day.massRules.creed) chips.push({ label: 'Creed', tone: 'positive' });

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

	function resolvePrayers(slugs: string[]): PrayerDoc[] {
		const out: PrayerDoc[] = [];
		const seen = new Set<string>();
		for (const slug of slugs) {
			if (seen.has(slug)) continue;
			const doc = getPrayer(slug);
			if (doc) {
				seen.add(slug);
				out.push(doc);
			}
		}
		return out;
	}

	const rhythmSections = $derived([
		{
			id: 'morning',
			title: 'Morning',
			titleBn: 'প্রভাতী',
			prayers: resolvePrayers(['morning-offering', 'guardian-angel', seasonalSlug]),
			extra: null
		},
		{
			id: 'midday',
			title: 'Midday / 3 PM',
			titleBn: 'মধ্যাহ্ন / বিকাল ৩টা',
			prayers: resolvePrayers([seasonalSlug, 'divine-mercy-chaplet']),
			extra: {
				label: `Rosary: ${day.rosary.name_en}`,
				labelBn: day.rosary.name_bn,
				href: '/faith/bible-history?view=basics&entry=rosary-mysteries'
			}
		},
		{
			id: 'evening',
			title: 'Evening / Night',
			titleBn: 'সান্ধ্য ও নৈশ',
			prayers: resolvePrayers(['examination-of-conscience', 'act-of-contrition', 'salve-regina']),
			extra: null
		}
	]);

	function toggle(key: string) {
		openKey = openKey === key ? null : key;
	}
</script>

<div class="today-panel" style="--vestment-accent: {accentHex};">
	<!-- Today's Status Card -->
	<section class="status-card" aria-label="Today's liturgical status">
		<div class="status-top">
			<div class="status-titles">
				<span class="status-date">
					{formatDisplayDate(day.date)} &bull; {seasonMeta.name_en} &bull; Year {day.sundayCycle} / Cycle {day.weekdayCycle}
				</span>
				<h2 class="status-feast">{day.celebration.title_en}</h2>
				<p class="status-feast-bn" lang="bn">{day.celebration.title_bn}</p>
			</div>
			<button type="button" class="readings-btn" onclick={onOpenReadings}>
				Readings &rarr;
			</button>
		</div>

		<div class="status-meta-row">
			<span class="monthly-ded">
				Monthly Dedication: <strong>{day.monthlyDedication.title_en}</strong>
				<span lang="bn" class="monthly-ded-bn">({day.monthlyDedication.title_bn})</span>
			</span>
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

		<div class="status-chips">
			{#each statusChips as chip (chip.label)}
				<span class="chip chip-{chip.tone}" title={chip.title}>{chip.label}</span>
			{/each}
		</div>
	</section>

	<!-- Seasonal / Active Devotions -->
	{#if day.devotions.length > 0}
		<section class="rhythm-card devotion-card" aria-label="Seasonal and active devotions">
			<header class="card-head">
				<h3 class="card-title">
					Seasonal &amp; Active Devotions
					<span class="card-title-bn" lang="bn">(আজকের বিশেষ ভক্তি)</span>
				</h3>
			</header>
			<div class="devotion-list">
				{#each day.devotions as dev (dev.id)}
					{@const linkedDoc = dev.prayer_slug ? getPrayer(dev.prayer_slug) : undefined}
					{@const itemKey = `dev:${dev.id}`}
					{@const isOpen = openKey === itemKey}
					<div class="devotion-row">
						<div class="devotion-info">
							<div class="devotion-head">
								<strong>{dev.title_en}</strong>
								{#if dev.progressLabel}
									<span class="progress-badge">{dev.progressLabel}</span>
								{/if}
							</div>
							<span class="devotion-bn" lang="bn">{dev.title_bn}</span>
							{#if dev.note_en}
								<p class="devotion-note">{dev.note_en}</p>
							{/if}
							{#if dev.note_bn}
								<p class="devotion-note" lang="bn">{dev.note_bn}</p>
							{/if}
						</div>
						{#if linkedDoc}
							<div class="devotion-actions">
								<button
									type="button"
									class="inline-btn"
									aria-expanded={isOpen}
									onclick={() => toggle(itemKey)}
								>
									{isOpen ? 'Hide' : 'Pray'}
								</button>
							</div>
						{/if}
					</div>
					{#if linkedDoc && isOpen}
						<div class="prayer-body" class:prayer-bn={prayerLang === 'bn'} lang={prayerLang}>
							{@html renderPrayerMarkdown(linkedDoc.body, prayerLang)}
							{#if prayerLang === 'bn' && linkedDoc.source_bn}
								<p class="prayer-source" lang="bn">
									<span>
										সূত্র: {linkedDoc.source_bn}
										{#if linkedDoc.status_bn === 'draft'}
											<span class="source-status">(draft)</span>
										{/if}
									</span>
								</p>
							{:else if prayerLang === 'en' && linkedDoc.source_en}
								<p class="prayer-source">
									<span>
										Source: {linkedDoc.source_en}
										{#if linkedDoc.status_en === 'draft'}
											<span class="source-status">(draft)</span>
										{/if}
									</span>
								</p>
							{/if}
							<button
								type="button"
								class="library-link"
								onclick={() => onOpenLibraryPrayer(linkedDoc.slug)}
							>
								Open in Prayer Library &rarr;
							</button>
						</div>
					{/if}
				{/each}
			</div>
		</section>
	{/if}

	<!-- Daily Rhythm Grid -->
	<div class="rhythm-grid">
		{#each rhythmSections as section (section.id)}
			<section class="rhythm-card" aria-label={section.title}>
				<header class="card-head">
					<h3 class="card-title">
						{section.title}
						<span class="card-title-bn" lang="bn">({section.titleBn})</span>
					</h3>
				</header>

				<div class="prayer-list">
					{#each section.prayers as prayer (prayer.slug)}
						{@const itemKey = `${section.id}:${prayer.slug}`}
						{@const isOpen = openKey === itemKey}
						<div class="prayer-row">
							<div class="prayer-trigger-wrap">
								<button
									type="button"
									class="prayer-trigger"
									aria-expanded={isOpen}
									onclick={() => toggle(itemKey)}
								>
									<span class="prayer-trigger-text">
										<span class="prayer-en">{prayer.title_en}</span>
										<span class="prayer-bn" lang="bn">{prayer.title_bn}</span>
									</span>
									<span class="chevron">{isOpen ? '▾' : '▸'}</span>
								</button>
								<PrayerInfoButton {prayer} defaultLang={prayerLang} />
							</div>
							{#if isOpen}
								<div class="prayer-body" class:prayer-bn={prayerLang === 'bn'} lang={prayerLang}>
									{@html renderPrayerMarkdown(prayer.body, prayerLang)}
									{#if prayerLang === 'bn' && prayer.source_bn}
										<p class="prayer-source" lang="bn">
											<span>
												সূত্র: {prayer.source_bn}
												{#if prayer.status_bn === 'draft'}
													<span class="source-status">(draft)</span>
												{/if}
											</span>
										</p>
									{:else if prayerLang === 'en' && prayer.source_en}
										<p class="prayer-source">
											<span>
												Source: {prayer.source_en}
												{#if prayer.status_en === 'draft'}
													<span class="source-status">(draft)</span>
												{/if}
											</span>
										</p>
									{/if}
									<button
										type="button"
										class="library-link"
										onclick={() => onOpenLibraryPrayer(prayer.slug)}
									>
										Open in Prayer Library &rarr;
									</button>
								</div>
							{/if}
						</div>
					{/each}

					{#if section.extra}
						<a href={section.extra.href} class="extra-row">
							<span class="extra-text">
								<span class="prayer-en">{section.extra.label}</span>
								<span class="prayer-bn" lang="bn">{section.extra.labelBn}</span>
							</span>
							<span class="extra-arrow">Guide &rarr;</span>
						</a>
					{/if}
				</div>
			</section>
		{/each}
	</div>

	<!-- External References: Liturgy of the Hours & Mass Propers -->
	<section class="ext-bar" aria-label="Liturgy of the Hours and Mass Propers">
		<span class="ext-label">
			Liturgy of the Hours &amp; Propers
			<span class="ext-label-bn" lang="bn">(দিব্য প্রার্থনাক্রম)</span>
			<ExternalLinksHelp />
		</span>
		<div class="ext-links">
			{#each externalLinks as link (link.id)}
				<a
					href={link.href}
					target="_blank"
					rel="noopener noreferrer"
					class="ext-pill"
				>
					{link.label} &nearr;
				</a>
			{/each}
		</div>
	</section>
</div>

<style>
	.today-panel {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.status-card {
		padding: 0.9rem 1rem;
		background-color: #fffdfa;
		border: 1px solid #e5e0d5;
		border-left: 4px solid var(--vestment-accent);
		border-radius: 8px;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.status-top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.status-titles {
		min-width: 0;
	}

	.status-date {
		font-size: 0.75rem;
		color: #6b655e;
		display: block;
	}

	.status-feast {
		margin: 0.15rem 0 0;
		font-size: 1.05rem;
		font-weight: 600;
		color: #1f1d1a;
		line-height: 1.3;
	}

	.status-feast-bn {
		margin: 0.1rem 0 0;
		font-size: 0.85rem;
		color: #57524b;
		line-height: 1.45;
	}

	.readings-btn {
		flex-shrink: 0;
		padding: 0.28rem 0.6rem;
		font-size: 0.75rem;
		font-weight: 600;
		border-radius: 6px;
		border: 1px solid #ded8cc;
		background-color: #f7f5f0;
		color: #2c2925;
		cursor: pointer;
	}

	.readings-btn:hover {
		background-color: #ece7dc;
	}

	.status-meta-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.45rem;
		font-size: 0.76rem;
		color: #57524b;
	}

	.lang-toggle {
		display: inline-flex;
		padding: 2px;
		background-color: #f3efe6;
		border: 1px solid #e2dccf;
		border-radius: 6px;
		gap: 2px;
	}

	.lang-btn {
		border: none;
		background: transparent;
		padding: 0.16rem 0.5rem;
		font-size: 0.72rem;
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

	.monthly-ded-bn {
		color: #6b655e;
	}

	.status-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		margin-top: 0.1rem;
	}

	.chip {
		font-size: 0.6875rem;
		font-weight: 500;
		line-height: 1.1;
		padding: 0.2rem 0.5rem;
		border-radius: 9999px;
		border: 1px solid #e0dad0;
		background-color: #f7f5f0;
		color: #4f4a43;
		white-space: nowrap;
	}

	.chip-positive {
		background-color: #edf5f1;
		border-color: #c5d8d0;
		color: #1f5140;
	}

	.chip-muted {
		background-color: #f1eee8;
		border-color: #ded8cc;
		color: #6e685f;
	}

	.chip-warn {
		background-color: #fdf2ee;
		border-color: #e8c7bc;
		color: #8a3420;
		font-weight: 600;
	}

	.chip-accent {
		background-color: #f5efe2;
		border-color: #dfd0b0;
		color: #6a4d1b;
		font-weight: 600;
	}

	.rhythm-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 0.75rem;
		align-items: start;
	}

	.rhythm-card {
		background-color: #fffdfa;
		border: 1px solid #e5e0d5;
		border-radius: 8px;
		overflow: hidden;
	}

	.devotion-card {
		border-left: 3px solid var(--vestment-accent);
	}

	.card-head {
		padding: 0.5rem 0.75rem;
		background-color: #f7f5f0;
		border-bottom: 1px solid #e5e0d5;
	}

	.card-title {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #4f4a43;
	}

	.card-title-bn {
		font-weight: 500;
		text-transform: none;
		letter-spacing: 0;
		color: #6b655e;
		margin-left: 0.25rem;
	}

	.prayer-list,
	.devotion-list {
		display: flex;
		flex-direction: column;
	}

	.prayer-row + .prayer-row,
	.extra-row {
		border-top: 1px solid #ede9e0;
	}

	.prayer-trigger-wrap {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding-right: 0.65rem;
	}

	.prayer-trigger-wrap:hover {
		background-color: #faf8f3;
	}

	.prayer-trigger {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.55rem 0.45rem 0.55rem 0.75rem;
		background: transparent;
		border: none;
		text-align: left;
		cursor: pointer;
		color: #1f1d1a;
	}

	.prayer-trigger-text,
	.extra-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.prayer-en {
		font-size: 0.84rem;
		font-weight: 600;
		color: #1f1d1a;
		line-height: 1.3;
	}

	.prayer-bn {
		font-size: 0.75rem;
		color: #6b655e;
		line-height: 1.4;
	}

	.chevron {
		font-size: 0.8rem;
		color: #7c756c;
		flex-shrink: 0;
	}

	.extra-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.55rem 0.75rem;
		text-decoration: none;
		background-color: #fcfaf5;
	}

	.extra-row:hover {
		background-color: #f4efe4;
	}

	.extra-arrow {
		font-size: 0.72rem;
		font-weight: 600;
		color: #235344;
		white-space: nowrap;
	}

	.prayer-body {
		padding: 0.65rem 0.85rem 0.75rem;
		background-color: #faf8f3;
		border-top: 1px solid #ede9e0;
		font-size: 0.875rem;
		line-height: 1.7;
		color: #2c2925;
	}

	.prayer-body.prayer-bn {
		font-size: 0.96rem;
		line-height: 1.85;
	}

	.source-status {
		font-style: italic;
	}

	.prayer-body :global(h3) {
		margin: 0.5rem 0 0.25rem;
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #7c756c;
	}

	.prayer-body :global(h3:first-child) {
		margin-top: 0;
	}

	.prayer-body :global(p) {
		margin: 0.3rem 0;
	}

	.library-link {
		margin-top: 0.5rem;
		padding: 0;
		border: none;
		background: none;
		font-size: 0.74rem;
		font-weight: 600;
		color: #235344;
		cursor: pointer;
	}

	.library-link:hover {
		text-decoration: underline;
	}

	.devotion-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.6rem 0.75rem;
	}

	.devotion-row + .devotion-row {
		border-top: 1px solid #ede9e0;
	}

	.devotion-info {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
	}

	.devotion-head {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.4rem;
		font-size: 0.85rem;
		color: #1f1d1a;
	}

	.progress-badge {
		font-size: 0.65rem;
		font-weight: 600;
		padding: 0.1rem 0.4rem;
		border-radius: 9999px;
		background-color: #f7f5f0;
		border: 1px solid #d9d1c2;
		color: #4f4a43;
	}

	.devotion-bn {
		font-size: 0.78rem;
		color: #57524b;
	}

	.devotion-note {
		margin: 0.15rem 0 0;
		font-size: 0.75rem;
		color: #5f5952;
		line-height: 1.45;
	}

	.devotion-actions {
		flex-shrink: 0;
	}

	.inline-btn {
		padding: 0.24rem 0.55rem;
		font-size: 0.72rem;
		font-weight: 600;
		border-radius: 5px;
		border: 1px solid #ded8cc;
		background-color: #f7f5f0;
		color: #2c2925;
		cursor: pointer;
	}

	.inline-btn:hover {
		background-color: #ece7dc;
	}

	.ext-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.5rem 0.75rem;
		padding: 0.65rem 0.85rem;
		background-color: #f7f5f0;
		border: 1px solid #e5e0d5;
		border-radius: 8px;
	}

	.ext-label {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.74rem;
		font-weight: 600;
		color: #4f4a43;
		white-space: nowrap;
	}

	.ext-label-bn {
		font-weight: 500;
		color: #6b655e;
		margin-left: 0.25rem;
	}

	.ext-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.ext-pill {
		font-size: 0.72rem;
		font-weight: 500;
		padding: 0.22rem 0.55rem;
		border-radius: 9999px;
		border: 1px solid #ded8cc;
		background-color: #fffdfa;
		color: #3d3933;
		text-decoration: none;
		white-space: nowrap;
	}

	.ext-pill:hover {
		background-color: #ece7dc;
		color: #1f1d1a;
	}

	.prayer-source {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 0.75rem;
		margin: 0.55rem 0 0;
		font-size: 0.7rem;
		color: #6b655e;
	}
</style>
