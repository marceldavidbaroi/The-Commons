<script lang="ts">
	import {
		addDays,
		getLiturgicalDay,
		getLiturgicalYear,
		getSeasonBoundaries,
		toIsoDate
	} from '$lib/liturgical/engine';
	import { FIXED_EVENTS } from '$lib/liturgical/data/fixed-events';
	import { LECTIONARY } from '$lib/liturgical/data/lectionary';
	import { SEASONS, SEASON_ORDER, VESTMENT_COLOR_HEX } from '$lib/liturgical/data/seasons';
	import { PRAYERS, SEASON_GUIDES, type SeasonStudyDoc } from '$lib/liturgical/content';
	import {
		RANK_LABELS,
		formatDisplayDate,
		formatShortDate,
		getLocalTodayIso,
		renderLiturgicalMarkdown
	} from '$lib/liturgical/utils';
	import {
		addSeasonToFlashcards,
		saveLiturgicalFlashcard
	} from '$lib/liturgical/flashcard-adapter';
	import type {
		FixedEvent,
		LiturgicalColor,
		LiturgicalDay,
		SeasonId
	} from '$lib/liturgical/types';

	interface Props {
		/** Liturgical year Y (spans Advent of Y-1 through Christ the King of Y). */
		liturgicalYear: number;
		onSelectDay?: (day: LiturgicalDay) => void;
	}

	type SelectedYearItem =
		| { kind: 'season'; seasonId: SeasonId; guide: SeasonStudyDoc }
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

	let { liturgicalYear, onSelectDay }: Props = $props();

	const todayIso = getLocalTodayIso();
	const todayDay = getLiturgicalDay(todayIso, { fixedEvents: FIXED_EVENTS });
	const todayLiturgicalYear = getLiturgicalYear(todayIso);

	const prevBoundaries = $derived(getSeasonBoundaries(liturgicalYear - 1));
	const currBoundaries = $derived(getSeasonBoundaries(liturgicalYear));

	const seasonDateSpans = $derived<Record<SeasonId, string>>({
		advent: `${formatShortDate(prevBoundaries.advent1)}, ${liturgicalYear - 1} – Dec 24`,
		christmas: `Dec 25, ${liturgicalYear - 1} – ${formatShortDate(currBoundaries.baptismOfTheLord)}, ${liturgicalYear}`,
		ordinary_1: `${formatShortDate(currBoundaries.ordinary1Start)} – ${formatShortDate(addDays(currBoundaries.ashWednesday, -1))}`,
		lent: `${formatShortDate(currBoundaries.ashWednesday)} – ${formatShortDate(addDays(currBoundaries.holyThursday, -1))}`,
		triduum: `${formatShortDate(currBoundaries.holyThursday)} – ${formatShortDate(currBoundaries.easterSunday)}`,
		easter: `${formatShortDate(currBoundaries.easterSunday)} – ${formatShortDate(currBoundaries.pentecost)}`,
		ordinary_2: `${formatShortDate(currBoundaries.ordinary2Start)} – ${formatShortDate(currBoundaries.christTheKing)}`
	});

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

		const movableMilestones: Array<{ season: SeasonId; iso: string; fallback: string }> = [
			{ season: 'advent', iso: prevBoundaries.advent1, fallback: 'First Sunday of Advent' },
			{ season: 'christmas', iso: prevBoundaries.holyFamily, fallback: 'The Holy Family of Jesus, Mary and Joseph' },
			{ season: 'christmas', iso: currBoundaries.baptismOfTheLord, fallback: 'Baptism of the Lord' },
			{ season: 'lent', iso: currBoundaries.ashWednesday, fallback: 'Ash Wednesday' },
			{ season: 'lent', iso: currBoundaries.palmSunday, fallback: 'Palm Sunday' },
			{ season: 'triduum', iso: currBoundaries.holyThursday, fallback: 'Holy Thursday' },
			{ season: 'triduum', iso: currBoundaries.goodFriday, fallback: 'Good Friday' },
			{ season: 'easter', iso: currBoundaries.easterSunday, fallback: 'Easter Sunday' },
			{ season: 'easter', iso: currBoundaries.divineMercySunday, fallback: 'Divine Mercy Sunday' },
			{ season: 'easter', iso: currBoundaries.ascension, fallback: 'Ascension of the Lord' },
			{ season: 'easter', iso: currBoundaries.pentecost, fallback: 'Pentecost Sunday' },
			{ season: 'ordinary_2', iso: currBoundaries.trinitySunday, fallback: 'Most Holy Trinity' },
			{ season: 'ordinary_2', iso: currBoundaries.corpusChristi, fallback: 'Corpus Christi' },
			{ season: 'ordinary_2', iso: currBoundaries.sacredHeart, fallback: 'Sacred Heart of Jesus' },
			{ season: 'ordinary_2', iso: currBoundaries.christTheKing, fallback: 'Christ the King' }
		];

		for (const m of movableMilestones) {
			const day = getLiturgicalDay(m.iso, { fixedEvents: FIXED_EVENTS });
			map[m.season].push({
				id: `movable-${m.iso}`,
				seasonId: m.season,
				title_en: day.celebration.title_en,
				title_bn: day.celebration.title_bn,
				color: day.celebration.color,
				rankLabel: RANK_LABELS[day.celebration.rank].label,
				isoDate: m.iso,
				summary_en: day.celebration.one_liner_en ?? m.fallback,
				summary_bn: day.celebration.one_liner_bn ?? '',
				prayer_slug: day.celebration.prayer_slug
			});
		}

		// Fixed Solemnities & Feasts mapped into the true liturgical year [prevAdvent1 .. currChristTheKing]
		const allFixed: FixedEvent[] = [];
		for (const entry of Object.values(FIXED_EVENTS)) {
			if (Array.isArray(entry)) {
				allFixed.push(...entry);
			} else {
				allFixed.push(entry);
			}
		}

		const yearStart = prevBoundaries.advent1;
		const yearEnd = addDays(currBoundaries.advent1, -1);

		for (const ev of allFixed) {
			if (ev.rank !== 'solemnity' && ev.rank !== 'feast') continue;
			const [mm, dd] = ev.dateKey.split('-').map(Number);

			// Candidate in liturgicalYear - 1 (Nov/Dec Advent & Christmas) or liturgicalYear (Jan–Nov)
			const prevCandidate = toIsoDate(liturgicalYear - 1, mm, dd);
			const currCandidate = toIsoDate(liturgicalYear, mm, dd);
			const iso =
				prevCandidate >= yearStart && prevCandidate <= yearEnd
					? prevCandidate
					: currCandidate >= yearStart && currCandidate <= yearEnd
						? currCandidate
						: null;
			if (!iso) continue;

			const seasonId = getLiturgicalDay(iso, { fixedEvents: FIXED_EVENTS }).season;
			map[seasonId].push({
				id: `fixed-${iso}-${ev.title_en}`,
				seasonId,
				title_en: ev.title_en,
				title_bn: ev.title_bn,
				color: ev.color,
				rankLabel: RANK_LABELS[ev.rank].label,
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

	let expandedSeasons = $state<Record<SeasonId, boolean>>({
		advent: todayDay.season === 'advent',
		christmas: todayDay.season === 'christmas',
		ordinary_1: todayDay.season === 'ordinary_1',
		lent: todayDay.season === 'lent',
		triduum: todayDay.season === 'triduum',
		easter: todayDay.season === 'easter',
		ordinary_2: todayDay.season === 'ordinary_2'
	});

	const initialGuide = SEASON_GUIDES[SEASONS[todayDay.season].study_slug];
	let selectedItem = $state<SelectedYearItem | null>(
		initialGuide ? { kind: 'season', seasonId: todayDay.season, guide: initialGuide } : null
	);
	let flashcardSaved = $state(false);
	let isSavingFlashcard = $state(false);

	function selectSeason(seasonId: SeasonId) {
		expandedSeasons[seasonId] = !expandedSeasons[seasonId];
		const guide = SEASON_GUIDES[SEASONS[seasonId].study_slug];
		if (guide) {
			selectedItem = { kind: 'season', seasonId, guide };
			flashcardSaved = false;
		}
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
			if (selectedItem.kind === 'season') {
				await addSeasonToFlashcards(SEASONS[selectedItem.seasonId]);
			} else {
				const lines = [
					selectedItem.title_bn,
					`Vestment: ${selectedItem.color}`,
					selectedItem.summary_en,
					selectedItem.summary_bn
				].filter(Boolean);
				await saveLiturgicalFlashcard({
					front: `${selectedItem.title_en} (${formatShortDate(selectedItem.isoDate)} • ${selectedItem.rankLabel})`,
					back: lines.join('\n'),
					tags: ['liturgical', 'feast', selectedItem.seasonId]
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

<div class="split-layout">
	<!-- Left Pane: Pure Chronological Church Year -->
	<aside class="nav-pane" aria-label="Church year timeline">
		{#each SEASON_ORDER as seasonId (seasonId)}
			{@const season = SEASONS[seasonId]}
			{@const isExpanded = expandedSeasons[seasonId]}
			{@const isCurrent = liturgicalYear === todayLiturgicalYear && todayDay.season === seasonId}
			{@const isSeasonActive =
				selectedItem?.kind === 'season' && selectedItem.seasonId === seasonId}
			{@const feasts = majorFeastsBySeason[seasonId]}

			<div class="season-group">
				<button
					type="button"
					class="season-row"
					class:active={isSeasonActive}
					onclick={() => selectSeason(seasonId)}
					aria-expanded={isExpanded}
				>
					<span class="chevron" class:rotated={isExpanded}>&#9656;</span>
					<span class="vestment-dot" style="background-color: {season.hex};" aria-hidden="true"></span>
					<span class="season-text">
						<span class="season-top">
							<span class="season-en">{season.name_en}</span>
							{#if isCurrent}
								<span class="now-badge">Now</span>
							{/if}
						</span>
						<span class="season-sub">
							<span lang="bn">{season.name_bn}</span>
							<span class="sep">&middot;</span>
							<span>{seasonDateSpans[seasonId]}</span>
						</span>
					</span>
				</button>

				{#if isExpanded}
					<div class="feast-list">
						{#each feasts as feast (feast.id)}
							<button
								type="button"
								class="feast-row"
								class:active={selectedItem?.kind === 'feast' &&
									selectedItem.isoDate === feast.isoDate &&
									selectedItem.title_en === feast.title_en}
								onclick={() => selectFeast(feast)}
							>
								<span
									class="feast-dot"
									style="background-color: {VESTMENT_COLOR_HEX[feast.color]};"
								></span>
								<span class="feast-title">{feast.title_en}</span>
								<span class="feast-date">{formatShortDate(feast.isoDate)}</span>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{/each}
	</aside>

	<!-- Right Pane: Season Guide or Feast Detail -->
	<section class="reader-pane" aria-label="Church year reader">
		{#if selectedItem?.kind === 'season'}
			{@const season = SEASONS[selectedItem.seasonId]}
			<header class="reader-header" style="--reader-accent: {season.hex};">
				<div>
					<div class="reader-kicker">Season Guide &bull; {seasonDateSpans[season.id]}</div>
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
				{@html renderLiturgicalMarkdown(selectedItem.guide.body, { stripLeadingH1: true })}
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
								inspectFeastDay(selectedItem?.kind === 'feast' ? selectedItem.isoDate : '')}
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
						<div class="linked-prayer-heading">Linked Prayer: {linkedPrayer.title_en}</div>
						<div class="markdown-body">
							{@html renderLiturgicalMarkdown(linkedPrayer.body)}
						</div>
					</div>
				{/if}
			</div>
		{:else}
			<div class="reader-empty">Select a season or feast to read.</div>
		{/if}
	</section>
</div>

<style>
	.split-layout {
		display: grid;
		grid-template-columns: minmax(290px, 370px) minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
	}

	.nav-pane {
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: var(--radius-md, 8px);
		padding: 0.45rem;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		max-height: calc(100vh - 180px);
		overflow-y: auto;
	}

	.season-group {
		display: flex;
		flex-direction: column;
	}

	.season-row {
		display: flex;
		align-items: flex-start;
		gap: 0.45rem;
		width: 100%;
		padding: 0.5rem 0.55rem;
		background: transparent;
		border: none;
		border-radius: 6px;
		cursor: pointer;
		text-align: left;
		color: var(--text-primary, #1c1917);
	}

	.season-row:hover {
		background: #f7f5f0;
	}

	.season-row.active {
		background: #f2ede2;
	}

	.chevron {
		font-size: 0.72rem;
		color: var(--text-muted, #6b655c);
		transition: transform 0.14s ease;
		display: inline-block;
		margin-top: 0.2rem;
	}

	.chevron.rotated {
		transform: rotate(90deg);
	}

	.vestment-dot {
		width: 9px;
		height: 9px;
		border-radius: 999px;
		flex-shrink: 0;
		margin-top: 0.32rem;
	}

	.season-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
		flex: 1;
	}

	.season-top {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.season-en {
		font-size: 0.92rem;
		font-weight: 600;
		line-height: 1.3;
	}

	.now-badge {
		font-size: 0.65rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		padding: 0.06rem 0.36rem;
		border-radius: 999px;
		background: #1c1917;
		color: #fffdfa;
	}

	.season-sub {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		flex-wrap: wrap;
		font-size: 0.78rem;
		color: var(--text-muted, #6b655c);
		line-height: 1.4;
		margin-top: 0.08rem;
	}

	.sep {
		opacity: 0.6;
	}

	.feast-list {
		margin: 0.15rem 0 0.35rem 1rem;
		padding-left: 0.6rem;
		border-left: 1px solid var(--border-subtle, #e5e0d5);
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
	}

	.feast-row {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		width: 100%;
		padding: 0.38rem 0.5rem;
		background: transparent;
		border: none;
		border-radius: 5px;
		cursor: pointer;
		text-align: left;
		font-size: 0.85rem;
		color: var(--text-primary, #1c1917);
	}

	.feast-row:hover {
		background: #f7f5f0;
	}

	.feast-row.active {
		background: #f2ede2;
		font-weight: 600;
	}

	.feast-dot {
		width: 6px;
		height: 6px;
		border-radius: 999px;
		flex-shrink: 0;
	}

	.feast-title {
		flex: 1;
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.feast-date {
		font-size: 0.72rem;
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
		padding: 0.9rem 1.15rem;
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
		font-size: 0.96rem;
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
		padding: 1.1rem 1.25rem;
	}

	.feast-summary {
		margin: 0 0 0.5rem;
		font-size: 1rem;
		line-height: 1.65;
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
		font-size: 0.8rem;
		font-weight: 700;
		color: var(--text-muted, #6b655c);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		margin-bottom: 0.55rem;
	}

	.markdown-body :global(h1) {
		margin: 1.1rem 0 0.5rem;
		font-size: 1.15rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.markdown-body :global(h2) {
		margin: 1.15rem 0 0.45rem;
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		padding-bottom: 0.25rem;
		border-bottom: 1px solid var(--border-subtle, #ece7dc);
	}

	.markdown-body :global(h3) {
		margin: 0.9rem 0 0.35rem;
		font-size: 0.95rem;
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
		font-size: 0.95rem;
		line-height: 1.7;
		color: var(--text-primary, #292524);
	}

	.markdown-body :global(ul),
	.markdown-body :global(ol) {
		padding-left: 1.25rem;
		margin: 0.4rem 0;
	}

	.reader-empty {
		padding: 2.5rem 1.5rem;
		text-align: center;
		font-size: 0.88rem;
		color: var(--text-muted, #6b655c);
	}

	@media (max-width: 900px) {
		.split-layout {
			grid-template-columns: 1fr;
		}

		.nav-pane {
			max-height: 300px;
		}
	}
</style>
