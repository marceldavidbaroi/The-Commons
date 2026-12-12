<script lang="ts">
	import {
		addDays,
		getLiturgicalDay,
		getSeasonBoundaries,
		toIsoDate
	} from '$lib/liturgical/engine';
	import { FIXED_EVENTS } from '$lib/liturgical/data/fixed-events';
	import { LECTIONARY } from '$lib/liturgical/data/lectionary';
	import { SEASONS, SEASON_ORDER, VESTMENT_COLOR_HEX } from '$lib/liturgical/data/seasons';
	import {
		PRAYERS,
		SEASON_GUIDES,
		TERM_GUIDES,
		type PrayerDoc,
		type SeasonStudyDoc,
		type TermGuideDoc
	} from '$lib/liturgical/content';
	import { formatDisplayDate, renderLiturgicalMarkdown } from '$lib/liturgical/utils';
	import {
		addPrayerToFlashcards,
		addSeasonToFlashcards,
		saveLiturgicalFlashcard
	} from '$lib/liturgical/flashcard-adapter';
	import type {
		FixedEvent,
		LiturgicalColor,
		LiturgicalDay,
		SeasonId
	} from '$lib/liturgical/types';

	export type TreeFilter = 'all' | 'terms' | 'seasons' | 'solemnities' | 'prayers';

	interface Props {
		year: number;
		filter?: TreeFilter;
		onSelectDay?: (day: LiturgicalDay) => void;
		onAddFlashcard?: (item: SelectedTreeItem) => Promise<void> | void;
	}

	export type SelectedTreeItem =
		| { kind: 'term'; guide: TermGuideDoc }
		| { kind: 'season'; seasonId: SeasonId; guide: SeasonStudyDoc }
		| { kind: 'prayer'; prayer: PrayerDoc }
		| {
				kind: 'feast';
				seasonId: SeasonId;
				title_en: string;
				title_bn: string;
				color: LiturgicalColor;
				rankLabel: string;
				isoDate: string;
				summary_en: string;
				summary_bn: string;
				prayer_slug?: string;
		  };

	let { year, filter = 'all', onSelectDay, onAddFlashcard }: Props = $props();

	const boundaries = $derived(getSeasonBoundaries(year));

	const seasonRules: Record<SeasonId, string> = {
		advent: '4 Sundays before Christmas (Nov 27–Dec 24)',
		christmas: 'Dec 25 through Baptism of the Lord',
		ordinary_1: 'Day after Baptism of the Lord to Shrove Tuesday',
		lent: 'Ash Wednesday (Easter − 46d) to Holy Thursday',
		triduum: 'Holy Thursday evening to Easter Sunday',
		easter: '50 days from Easter Sunday through Pentecost',
		ordinary_2: 'Monday after Pentecost through Week 34 (Christ the King)'
	};

	const seasonDateSpans = $derived<Record<SeasonId, string>>({
		advent: `${formatDisplayDate(boundaries.advent1)} – Dec 24`,
		christmas: `Dec 25 – ${formatDisplayDate(boundaries.baptismOfTheLord)}`,
		ordinary_1: `${formatDisplayDate(boundaries.ordinary1Start)} – ${formatDisplayDate(addDays(boundaries.ashWednesday, -1))}`,
		lent: `${formatDisplayDate(boundaries.ashWednesday)} – ${formatDisplayDate(addDays(boundaries.holyThursday, -1))}`,
		triduum: `${formatDisplayDate(boundaries.holyThursday)} – ${formatDisplayDate(boundaries.easterSunday)}`,
		easter: `${formatDisplayDate(boundaries.easterSunday)} – ${formatDisplayDate(boundaries.pentecost)}`,
		ordinary_2: `${formatDisplayDate(boundaries.ordinary2Start)} – ${formatDisplayDate(boundaries.christTheKing)}`
	});

	interface FeastNode {
		id: string;
		seasonId: SeasonId;
		title_en: string;
		title_bn: string;
		color: LiturgicalColor;
		rankLabel: string;
		isoDate: string;
		summary_en: string;
		summary_bn: string;
		prayer_slug?: string;
	}

	function resolveFixedSeason(dateKey: string): SeasonId {
		const [mm, dd] = dateKey.split('-').map(Number);
		const iso = toIsoDate(year, mm, dd);
		return getLiturgicalDay(iso, { fixedEvents: FIXED_EVENTS }).season;
	}

	const majorFeastsBySeason = $derived.by(() => {
		const map: Record<SeasonId, FeastNode[]> = {
			advent: [],
			christmas: [],
			ordinary_1: [],
			lent: [],
			triduum: [],
			easter: [],
			ordinary_2: []
		};

		// Movable anchor milestones
		const movableMilestones: Array<{ season: SeasonId; iso: string; label: string }> = [
			{ season: 'advent', iso: boundaries.advent1, label: 'First Sunday of Advent' },
			{ season: 'christmas', iso: boundaries.baptismOfTheLord, label: 'Baptism of the Lord' },
			{ season: 'lent', iso: boundaries.ashWednesday, label: 'Ash Wednesday' },
			{ season: 'lent', iso: boundaries.palmSunday, label: 'Palm Sunday' },
			{ season: 'triduum', iso: boundaries.holyThursday, label: 'Holy Thursday' },
			{ season: 'triduum', iso: boundaries.goodFriday, label: 'Good Friday' },
			{ season: 'easter', iso: boundaries.easterSunday, label: 'Easter Sunday' },
			{ season: 'easter', iso: boundaries.divineMercySunday, label: 'Divine Mercy Sunday' },
			{ season: 'easter', iso: boundaries.ascension, label: 'Ascension of the Lord' },
			{ season: 'easter', iso: boundaries.pentecost, label: 'Pentecost Sunday' },
			{ season: 'ordinary_2', iso: boundaries.trinitySunday, label: 'Most Holy Trinity' },
			{ season: 'ordinary_2', iso: boundaries.corpusChristi, label: 'Corpus Christi' },
			{ season: 'ordinary_2', iso: boundaries.sacredHeart, label: 'Sacred Heart of Jesus' },
			{ season: 'ordinary_2', iso: boundaries.christTheKing, label: 'Christ the King' }
		];

		for (const m of movableMilestones) {
			const day = getLiturgicalDay(m.iso, { fixedEvents: FIXED_EVENTS });
			map[m.season].push({
				id: `movable-${m.iso}`,
				seasonId: m.season,
				title_en: day.celebration.title_en,
				title_bn: day.celebration.title_bn,
				color: day.celebration.color,
				rankLabel: day.celebration.rank === 'triduum' ? 'Triduum' : 'Solemnity',
				isoDate: m.iso,
				summary_en: day.celebration.one_liner_en ?? m.label,
				summary_bn: day.celebration.one_liner_bn ?? '',
				prayer_slug: day.celebration.prayer_slug
			});
		}

		// Fixed Solemnities & Feasts
		const allFixed: FixedEvent[] = [];
		for (const entry of Object.values(FIXED_EVENTS)) {
			if (Array.isArray(entry)) {
				allFixed.push(...entry);
			} else {
				allFixed.push(entry);
			}
		}

		for (const ev of allFixed) {
			if (ev.rank !== 'solemnity' && ev.rank !== 'feast') continue;
			const [mm, dd] = ev.dateKey.split('-').map(Number);
			const iso = toIsoDate(year, mm, dd);
			const seasonId = resolveFixedSeason(ev.dateKey);
			map[seasonId].push({
				id: `fixed-${ev.dateKey}-${ev.title_en}`,
				seasonId,
				title_en: ev.title_en,
				title_bn: ev.title_bn,
				color: ev.color,
				rankLabel: ev.rank === 'solemnity' ? 'Solemnity' : 'Feast',
				isoDate: iso,
				summary_en: ev.one_liner_en,
				summary_bn: ev.one_liner_bn,
				prayer_slug: ev.prayer_slug
			});
		}

		for (const s of SEASON_ORDER) {
			map[s].sort((a, b) => a.isoDate.localeCompare(b.isoDate));
		}

		return map;
	});

	const allPrayers = Object.values(PRAYERS);
	const allTermGuides = Object.values(TERM_GUIDES);

	let expandedSeasons = $state<Record<string, boolean>>({
		terms: true,
		advent: true,
		christmas: true,
		ordinary_1: false,
		lent: false,
		triduum: false,
		easter: false,
		ordinary_2: false,
		core_prayers: true
	});

	const defaultGuide = SEASON_GUIDES[SEASONS.advent.study_slug];
	let selectedItem = $state<SelectedTreeItem | null>(
		allTermGuides[0]
			? { kind: 'term', guide: allTermGuides[0] }
			: defaultGuide
				? { kind: 'season', seasonId: 'advent', guide: defaultGuide }
				: null
	);
	let flashcardSaved = $state(false);
	let isSavingFlashcard = $state(false);

	function toggleSeason(id: string) {
		expandedSeasons[id] = !expandedSeasons[id];
	}

	function selectTermGuide(guide: TermGuideDoc) {
		selectedItem = { kind: 'term', guide };
		flashcardSaved = false;
	}

	function selectSeasonGuide(seasonId: SeasonId) {
		const guide = SEASON_GUIDES[SEASONS[seasonId].study_slug];
		if (guide) {
			selectedItem = { kind: 'season', seasonId, guide };
			flashcardSaved = false;
		}
	}

	function selectPrayer(prayer: PrayerDoc) {
		selectedItem = { kind: 'prayer', prayer };
		flashcardSaved = false;
	}

	function selectFeast(feast: FeastNode) {
		selectedItem = { kind: 'feast', ...feast };
		flashcardSaved = false;
	}

	async function handleSaveFlashcard() {
		if (!selectedItem || isSavingFlashcard) return;
		isSavingFlashcard = true;
		flashcardSaved = true;
		try {
			if (onAddFlashcard) {
				await onAddFlashcard(selectedItem);
			} else if (selectedItem.kind === 'term') {
				await saveLiturgicalFlashcard({
					front: selectedItem.guide.title_bn
						? `${selectedItem.guide.title_en} (${selectedItem.guide.title_bn})`
						: selectedItem.guide.title_en,
					back: selectedItem.guide.body.trim(),
					tags: ['liturgical', 'terms', selectedItem.guide.slug]
				});
			} else if (selectedItem.kind === 'season') {
				await addSeasonToFlashcards(SEASONS[selectedItem.seasonId]);
			} else if (selectedItem.kind === 'prayer') {
				await addPrayerToFlashcards(selectedItem.prayer);
			} else {
				const lines = [
					selectedItem.title_bn,
					`Vestment: ${selectedItem.color}`,
					selectedItem.summary_en,
					selectedItem.summary_bn
				].filter(Boolean);
				await saveLiturgicalFlashcard({
					front: `${selectedItem.title_en} (${selectedItem.isoDate.slice(5)} • ${selectedItem.rankLabel})`,
					back: lines.join('\n'),
					tags: ['liturgical', 'saint', selectedItem.seasonId]
				});
			}
			setTimeout(() => {
				flashcardSaved = false;
			}, 2000);
		} catch {
			flashcardSaved = false;
		} finally {
			isSavingFlashcard = false;
		}
	}

	function inspectFeastDay(isoDate: string) {
		if (!onSelectDay) return;
		const day = getLiturgicalDay(isoDate, {
			fixedEvents: FIXED_EVENTS,
			lectionary: LECTIONARY
		});
		onSelectDay(day);
	}
</script>

<div class="tree-split">
	<!-- Left Pane: Chronological Church Year Tree -->
	<aside class="tree-pane" aria-label="Liturgical year study tree">
		{#if filter === 'all' || filter === 'terms'}
			<div class="tree-group">
				<button
					type="button"
					class="tree-season-btn"
					onclick={() => toggleSeason('terms')}
					aria-expanded={expandedSeasons.terms}
				>
					<span class="chevron" class:rotated={expandedSeasons.terms}>&#9656;</span>
					<span class="vestment-dot" style="background-color: #1e6b52;" aria-hidden="true"></span>
					<span class="season-labels">
						<span class="season-en">Liturgical Terms &amp; Ranks</span>
						<span class="season-bn" lang="bn">লিটার্জিক্যাল পরিভাষা ও স্তর</span>
					</span>
				</button>

				{#if expandedSeasons.terms || filter === 'terms'}
					<div class="tree-children">
						{#each allTermGuides as guide (guide.slug)}
							<button
								type="button"
								class="tree-leaf tree-leaf-bilingual"
								class:active={selectedItem?.kind === 'term' &&
									selectedItem.guide.slug === guide.slug}
								onclick={() => selectTermGuide(guide)}
							>
								<span class="leaf-tag">Guide</span>
								<span class="leaf-titles">
									<span class="leaf-title">{guide.title_en}</span>
									{#if guide.title_bn}
										<span class="leaf-title-bn" lang="bn">{guide.title_bn}</span>
									{/if}
								</span>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{/if}

		{#if filter !== 'prayers' && filter !== 'terms'}
			{#each SEASON_ORDER as seasonId (seasonId)}
				{@const season = SEASONS[seasonId]}
				{@const isExpanded = expandedSeasons[seasonId] ?? false}
				{@const feasts = majorFeastsBySeason[seasonId]}
				{@const seasonPrayers = allPrayers.filter((p) => p.season === seasonId)}

				<div class="tree-group">
					<button
						type="button"
						class="tree-season-btn"
						onclick={() => toggleSeason(seasonId)}
						aria-expanded={isExpanded}
					>
						<span class="chevron" class:rotated={isExpanded}>&#9656;</span>
						<span
							class="vestment-dot"
							style="background-color: {season.hex};"
							aria-hidden="true"
						></span>
						<span class="season-labels">
							<span class="season-en">{season.name_en}</span>
							<span class="season-bn" lang="bn">{season.name_bn}</span>
						</span>
					</button>

					{#if isExpanded}
						<div class="tree-children">
							<div class="season-rule">{seasonRules[seasonId]}</div>
							<div class="season-span">{seasonDateSpans[seasonId]}</div>

							{#if filter === 'all' || filter === 'seasons'}
								{@const guide = SEASON_GUIDES[season.study_slug]}
								{#if guide}
									<button
										type="button"
										class="tree-leaf"
										class:active={selectedItem?.kind === 'season' &&
											selectedItem.seasonId === seasonId}
										onclick={() => selectSeasonGuide(seasonId)}
									>
										<span class="leaf-tag">Guide</span>
										<span class="leaf-title">{guide.title_en}</span>
									</button>
								{/if}
							{/if}

							{#if filter === 'all' || filter === 'solemnities'}
								{#each feasts as feast (feast.id)}
									<button
										type="button"
										class="tree-leaf"
										class:active={selectedItem?.kind === 'feast' &&
											selectedItem.isoDate === feast.isoDate &&
											selectedItem.title_en === feast.title_en}
										onclick={() => selectFeast(feast)}
									>
										<span
											class="leaf-dot"
											style="background-color: {VESTMENT_COLOR_HEX[feast.color]};"
										></span>
										<span class="leaf-title">{feast.title_en}</span>
										<span class="leaf-meta">{feast.isoDate.slice(5)}</span>
									</button>
								{/each}
							{/if}

							{#if filter === 'all'}
								{#each seasonPrayers as prayer (prayer.slug)}
									<button
										type="button"
										class="tree-leaf"
										class:active={selectedItem?.kind === 'prayer' &&
											selectedItem.prayer.slug === prayer.slug}
										onclick={() => selectPrayer(prayer)}
									>
										<span class="leaf-tag">Prayer</span>
										<span class="leaf-title">{prayer.title_en}</span>
									</button>
								{/each}
							{/if}
						</div>
					{/if}
				</div>
			{/each}
		{/if}

		{#if filter === 'all' || filter === 'prayers'}
			<div class="tree-group">
				<button
					type="button"
					class="tree-season-btn"
					onclick={() => toggleSeason('core_prayers')}
					aria-expanded={expandedSeasons.core_prayers}
				>
					<span class="chevron" class:rotated={expandedSeasons.core_prayers}>&#9656;</span>
					<span class="vestment-dot" style="background-color: #d4af37;" aria-hidden="true"></span>
					<span class="season-labels">
						<span class="season-en">Traditional Prayers</span>
						<span class="season-bn" lang="bn">প্রথাগত প্রার্থনা</span>
					</span>
				</button>

				{#if expandedSeasons.core_prayers || filter === 'prayers'}
					<div class="tree-children">
						{#each allPrayers as prayer (prayer.slug)}
							<button
								type="button"
								class="tree-leaf"
								class:active={selectedItem?.kind === 'prayer' &&
									selectedItem.prayer.slug === prayer.slug}
								onclick={() => selectPrayer(prayer)}
							>
								<span class="leaf-tag">{prayer.category}</span>
								<span class="leaf-title">{prayer.title_en}</span>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</aside>

	<!-- Right Pane: Inline Markdown Study & Prayer Reader -->
	<section class="reader-pane" aria-label="Study and prayer reader">
		{#if selectedItem?.kind === 'term'}
			<header class="reader-header" style="--reader-accent: #1e6b52;">
				<div>
					<div class="reader-kicker">Liturgical Basics &bull; {selectedItem.guide.category}</div>
					<h2 class="reader-title">{selectedItem.guide.title_en}</h2>
					{#if selectedItem.guide.title_bn}
						<p class="reader-title-bn" lang="bn">{selectedItem.guide.title_bn}</p>
					{/if}
				</div>
				<button
					type="button"
					class="flashcard-btn"
					class:saved={flashcardSaved}
					onclick={handleSaveFlashcard}
				>
					{flashcardSaved ? 'Saved ✓' : '+ Add to Flashcards'}
				</button>
			</header>
			<div class="reader-body markdown-body">
				{@html renderLiturgicalMarkdown(selectedItem.guide.body)}
			</div>
		{:else if selectedItem?.kind === 'season'}
			{@const season = SEASONS[selectedItem.seasonId]}
			<header class="reader-header" style="--reader-accent: {season.hex};">
				<div>
					<div class="reader-kicker">Season Study Guide &bull; {seasonDateSpans[season.id]}</div>
					<h2 class="reader-title">{selectedItem.guide.title_en}</h2>
					<p class="reader-title-bn" lang="bn">{selectedItem.guide.title_bn}</p>
				</div>
				<button
					type="button"
					class="flashcard-btn"
					class:saved={flashcardSaved}
					onclick={handleSaveFlashcard}
				>
					{flashcardSaved ? 'Saved ✓' : '+ Add to Flashcards'}
				</button>
			</header>
			<div class="reader-body markdown-body">
				{@html renderLiturgicalMarkdown(selectedItem.guide.body)}
			</div>
		{:else if selectedItem?.kind === 'prayer'}
			<header class="reader-header" style="--reader-accent: #d4af37;">
				<div>
					<div class="reader-kicker">Bilingual Prayer &bull; {selectedItem.prayer.category}</div>
					<h2 class="reader-title">{selectedItem.prayer.title_en}</h2>
					{#if selectedItem.prayer.title_bn}
						<p class="reader-title-bn" lang="bn">{selectedItem.prayer.title_bn}</p>
					{/if}
				</div>
				<button
					type="button"
					class="flashcard-btn"
					class:saved={flashcardSaved}
					onclick={handleSaveFlashcard}
				>
					{flashcardSaved ? 'Saved ✓' : '+ Add to Flashcards'}
				</button>
			</header>
			<div class="reader-body markdown-body">
				{@html renderLiturgicalMarkdown(selectedItem.prayer.body)}
			</div>
		{:else if selectedItem?.kind === 'feast'}
			{@const accentHex = VESTMENT_COLOR_HEX[selectedItem.color]}
			{@const linkedPrayer = selectedItem.prayer_slug ? PRAYERS[selectedItem.prayer_slug] : null}
			<header class="reader-header" style="--reader-accent: {accentHex};">
				<div>
					<div class="reader-kicker">
						{selectedItem.rankLabel} &bull; {formatDisplayDate(selectedItem.isoDate)}
					</div>
					<h2 class="reader-title">{selectedItem.title_en}</h2>
					{#if selectedItem.title_bn}
						<p class="reader-title-bn" lang="bn">{selectedItem.title_bn}</p>
					{/if}
				</div>
				<div class="reader-actions">
					{#if onSelectDay}
						<button
							type="button"
							class="inspect-btn"
							onclick={() =>
								inspectFeastDay(
									selectedItem?.kind === 'feast' ? selectedItem.isoDate : ''
								)
							}
						>
							Inspect Day
						</button>
					{/if}
					<button
						type="button"
						class="flashcard-btn"
						class:saved={flashcardSaved}
						onclick={handleSaveFlashcard}
					>
						{flashcardSaved ? 'Saved ✓' : '+ Add to Flashcards'}
					</button>
				</div>
			</header>
			<div class="reader-body">
				<p class="feast-summary">{selectedItem.summary_en}</p>
				{#if selectedItem.summary_bn}
					<p class="feast-summary-bn" lang="bn">{selectedItem.summary_bn}</p>
				{/if}
				{#if linkedPrayer}
					<div class="linked-prayer-box">
						<div class="linked-prayer-heading">
							Linked Prayer: {linkedPrayer.title_en}
						</div>
						<div class="markdown-body">
							{@html renderLiturgicalMarkdown(linkedPrayer.body)}
						</div>
					</div>
				{/if}
			</div>
		{:else}
			<div class="reader-empty">
				Select any season guide, feast, or prayer from the tree to read.
			</div>
		{/if}
	</section>
</div>

<style>
	.tree-split {
		display: grid;
		grid-template-columns: minmax(280px, 360px) minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
	}

	.tree-pane {
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: var(--radius-md, 8px);
		padding: 0.45rem;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		max-height: calc(100vh - 180px);
		overflow-y: auto;
	}

	.tree-group {
		display: flex;
		flex-direction: column;
	}

	.tree-season-btn {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		width: 100%;
		padding: 0.45rem 0.5rem;
		background: transparent;
		border: none;
		border-radius: 6px;
		cursor: pointer;
		text-align: left;
		color: var(--text-primary, #1c1917);
	}

	.tree-season-btn:hover {
		background: #f7f5f0;
	}

	.chevron {
		font-size: 0.72rem;
		color: var(--text-muted, #6b655c);
		transition: transform 0.14s ease;
		display: inline-block;
	}

	.chevron.rotated {
		transform: rotate(90deg);
	}

	.vestment-dot {
		width: 9px;
		height: 9px;
		border-radius: 999px;
		flex-shrink: 0;
	}

	.season-labels {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.season-en {
		font-size: 0.94rem;
		font-weight: 600;
		line-height: 1.3;
	}

	.season-bn {
		font-size: 0.82rem;
		color: var(--text-muted, #6b655c);
		line-height: 1.4;
	}

	.tree-children {
		margin-left: 0.9rem;
		padding-left: 0.6rem;
		border-left: 1px solid var(--border-subtle, #e5e0d5);
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		margin-bottom: 0.35rem;
	}

	.season-rule {
		font-size: 0.78rem;
		color: var(--text-muted, #6b655c);
		padding: 0.2rem 0.35rem 0;
	}

	.season-span {
		font-size: 0.76rem;
		color: var(--text-muted, #8a8275);
		padding: 0 0.35rem 0.3rem;
	}

	.tree-leaf {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		width: 100%;
		padding: 0.42rem 0.55rem;
		background: transparent;
		border: none;
		border-radius: 5px;
		cursor: pointer;
		text-align: left;
		font-size: 0.88rem;
		color: var(--text-primary, #1c1917);
	}

	.tree-leaf:hover {
		background: #f7f5f0;
	}

	.tree-leaf.active {
		background: #f2ede2;
		font-weight: 600;
	}

	.leaf-tag {
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		padding: 0.08rem 0.28rem;
		border-radius: 3px;
		background: #f3efe6;
		color: var(--text-muted, #6b655c);
		flex-shrink: 0;
	}

	.leaf-dot {
		width: 6px;
		height: 6px;
		border-radius: 999px;
		flex-shrink: 0;
	}

	.leaf-title {
		flex: 1;
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.tree-leaf-bilingual {
		align-items: flex-start;
	}

	.leaf-titles {
		display: flex;
		flex-direction: column;
		min-width: 0;
		flex: 1;
	}

	.leaf-title-bn {
		font-size: 0.78rem;
		line-height: 1.35;
		color: var(--text-muted, #6b655c);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.leaf-meta {
		font-size: 0.68rem;
		color: var(--text-muted, #6b655c);
		flex-shrink: 0;
	}

	.reader-pane {
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: var(--radius-md, 8px);
		overflow: hidden;
	}

	.reader-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.9rem 1.1rem;
		border-bottom: 1px solid var(--border-subtle, #e5e0d5);
		border-left: 4px solid var(--reader-accent, #1e6b52);
		background: #fcfaf5;
	}

	.reader-kicker {
		font-size: 0.72rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--text-muted, #6b655c);
		margin-bottom: 0.2rem;
	}

	.reader-title {
		margin: 0;
		font-size: 1.2rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.reader-title-bn {
		margin: 0.2rem 0 0;
		font-size: 0.98rem;
		line-height: 1.55;
		color: var(--text-muted, #6b655c);
	}

	.reader-actions {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		flex-shrink: 0;
	}

	.inspect-btn,
	.flashcard-btn {
		padding: 0.38rem 0.7rem;
		font-size: 0.78rem;
		font-weight: 600;
		border-radius: 6px;
		cursor: pointer;
		white-space: nowrap;
	}

	.inspect-btn {
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #d6cfc2);
		color: var(--text-primary, #1c1917);
	}

	.inspect-btn:hover {
		background: #f7f5f0;
	}

	.flashcard-btn {
		background: var(--text-primary, #1c1917);
		border: 1px solid var(--text-primary, #1c1917);
		color: #fffdfa;
	}

	.flashcard-btn.saved {
		background: #1e6b52;
		border-color: #1e6b52;
	}

	.reader-body {
		padding: 1rem 1.2rem;
	}

	.feast-summary {
		margin: 0 0 0.5rem;
		font-size: 1rem;
		line-height: 1.6;
		color: var(--text-primary, #1c1917);
	}

	.feast-summary-bn {
		margin: 0;
		font-size: 0.95rem;
		line-height: 1.65;
		color: var(--text-muted, #57534e);
	}

	.linked-prayer-box {
		margin-top: 1.1rem;
		padding-top: 0.9rem;
		border-top: 1px solid var(--border-subtle, #e5e0d5);
	}

	.linked-prayer-heading {
		font-size: 0.82rem;
		font-weight: 700;
		color: var(--text-muted, #6b655c);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		margin-bottom: 0.55rem;
	}

	.markdown-body :global(h1),
	.markdown-body :global(h2),
	.markdown-body :global(h3) {
		margin: 1rem 0 0.45rem;
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.markdown-body :global(h1:first-child),
	.markdown-body :global(h2:first-child),
	.markdown-body :global(h3:first-child) {
		margin-top: 0;
	}

	.markdown-body :global(p),
	.markdown-body :global(li) {
		font-size: 0.97rem;
		line-height: 1.7;
		color: var(--text-primary, #292524);
	}

	.markdown-body :global(ul),
	.markdown-body :global(ol) {
		padding-left: 1.2rem;
		margin: 0.4rem 0;
	}

	.reader-empty {
		padding: 2.5rem 1.5rem;
		text-align: center;
		font-size: 0.88rem;
		color: var(--text-muted, #6b655c);
	}

	@media (max-width: 900px) {
		.tree-split {
			grid-template-columns: 1fr;
		}

		.tree-pane {
			max-height: 300px;
		}
	}
</style>
