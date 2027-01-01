import { describe, it, expect } from 'vitest';
import {
	CATECHISM_LESSONS,
	CATECHISM_STAGES,
	COMPENDIUM_FORMULAS,
	COMPENDIUM_PARTS,
	COMPENDIUM_QAS,
	COMPENDIUM_SECTIONS,
	CATECHISM_DAILY_SEQUENCE,
	SCRIPTURE_VERSES,
	getAdjacentCompendiumSections,
	getAdjacentLessons,
	getCompendiumPartSections,
	getCompendiumSection,
	getDailyCatechismQueue,
	getLesson,
	getStageFormulas,
	getStageLessons,
	resolveCompendiumQAs,
	resolveScriptureVerses,
	searchCatechism
} from './index';

describe('catechism content loader', () => {
	it('loads the complete English Compendium dataset (598 Q&As + Appendix B)', () => {
		expect(COMPENDIUM_QAS).toHaveLength(598);
		expect(COMPENDIUM_FORMULAS.length).toBeGreaterThanOrEqual(12);
		expect(SCRIPTURE_VERSES.length).toBeGreaterThanOrEqual(14);
	});

	it('defines all 5 stages (Stage 0–4) with valid formula references', () => {
		expect(CATECHISM_STAGES.map((s) => s.id)).toEqual([
			'orientation',
			'believe',
			'worship',
			'live',
			'pray'
		]);
		for (const stage of CATECHISM_STAGES) {
			const formulas = getStageFormulas(stage.id);
			expect(formulas).toHaveLength(stage.formula_ids.length);
		}
	});

	it('loads all 27 lessons across Stages 0–4 with valid references and non-empty sections', () => {
		expect(getStageLessons('orientation')).toHaveLength(3);
		expect(getStageLessons('believe')).toHaveLength(7);
		expect(getStageLessons('worship')).toHaveLength(6);
		expect(getStageLessons('live')).toHaveLength(6);
		expect(getStageLessons('pray')).toHaveLength(5);
		expect(CATECHISM_LESSONS).toHaveLength(27);

		for (const lesson of CATECHISM_LESSONS) {
			expect(lesson.slug).toBeTruthy();
			expect(lesson.title).toBeTruthy();
			expect(lesson.core_idea.length).toBeGreaterThan(40);
			expect(lesson.go_deeper.length).toBeGreaterThanOrEqual(2);
			expect(lesson.reflection.length).toBeGreaterThan(10);
			expect(lesson.pray_or_practice.length).toBeGreaterThan(10);

			const resolvedQAs = resolveCompendiumQAs(lesson.compendium_ids);
			expect(resolvedQAs).toHaveLength(lesson.compendium_ids.length);

			const resolvedScripture = resolveScriptureVerses(lesson.scripture_refs);
			expect(resolvedScripture).toHaveLength(lesson.scripture_refs.length);
		}
	});

	it('resolves lesson lookups and stage-boundary adjacency', () => {
		const lesson = getLesson('holy-spirit-and-church');
		expect(lesson).toBeDefined();
		expect(lesson?.stage).toBe('believe');

		const adj = getAdjacentLessons('holy-spirit-and-church');
		expect(adj.prev?.slug).toBe('paschal-mystery');
		expect(adj.isLastInStage).toBe(true);
	});

	it('searches both lessons and all 598 Compendium Q&As', () => {
		const byNumber = searchCatechism('#534');
		expect(byNumber.qas).toHaveLength(1);
		expect(byNumber.qas[0].number).toBe(534);

		const byKeyword = searchCatechism('trinity');
		expect(byKeyword.lessons.some((l) => l.slug === 'who-god-is')).toBe(true);
		expect(byKeyword.qas.length).toBeGreaterThan(0);

		const prayerOnly = searchCatechism('contemplative prayer');
		expect(prayerOnly.qas.some((qa) => qa.number === 571)).toBe(true);
	});

	it('groups all 598 Compendium Q&As into 4 Parts and sequential Level 2 sections', () => {
		expect(COMPENDIUM_PARTS).toHaveLength(4);
		const totalQAs = COMPENDIUM_PARTS.reduce((sum, p) => sum + p.qa_count, 0);
		expect(totalQAs).toBe(598);
		expect(COMPENDIUM_SECTIONS.length).toBeGreaterThan(50);

		const p1Sections = getCompendiumPartSections(1);
		expect(p1Sections[0].start_number).toBe(1);
		expect(getCompendiumSection(p1Sections[0].slug)?.qa_count).toBe(p1Sections[0].qa_count);

		const adj = getAdjacentCompendiumSections(COMPENDIUM_SECTIONS[0].slug);
		expect(adj.prev).toBeNull();
		expect(adj.next?.slug).toBe(COMPENDIUM_SECTIONS[1].slug);
	});

	it('builds the gentle daily Catechism queue (Level 1 -> Level 2, max 2 catch-up)', () => {
		expect(CATECHISM_DAILY_SEQUENCE).toHaveLength(116);

		// Fresh user gets 1 item (Level 1 #1)
		const emptyQueue = getDailyCatechismQueue(new Map(), '2027-01-05');
		expect(emptyQueue.items).toHaveLength(1);
		expect(emptyQueue.items[0].slug).toBe('what-is-the-catechism');
		expect(emptyQueue.doneToday).toBe(false);

		// Missed multiple days -> capped strictly at 2 unread items
		const missedMap = new Map([
			['what-is-the-catechism', { status: 'completed', completed_at: '2027-01-01T08:00:00Z' }]
		]);
		const missedQueue = getDailyCatechismQueue(missedMap, '2027-01-05');
		expect(missedQueue.items).toHaveLength(2);
		expect(missedQueue.caughtUpFromMissedDay).toBe(true);
		expect(missedQueue.items[0].slug).toBe('four-pillars-one-story');

		// Already completed one today -> doneToday + 1 optional bonus item
		const todayMap = new Map([
			['what-is-the-catechism', { status: 'completed', completed_at: '2027-01-05T08:00:00Z' }]
		]);
		const doneQueue = getDailyCatechismQueue(todayMap, '2027-01-05');
		expect(doneQueue.doneToday).toBe(true);
		expect(doneQueue.items).toHaveLength(0);
		expect(doneQueue.bonusItem?.slug).toBe('four-pillars-one-story');

		// Finishing all 27 Level 1 lessons automatically rolls into Level 2 #1
		const allL1 = new Map(
			CATECHISM_LESSONS.map((l) => [
				l.slug,
				{ status: 'completed', completed_at: '2027-01-04T08:00:00Z' }
			])
		);
		const l2Queue = getDailyCatechismQueue(allL1, '2027-01-05');
		expect(l2Queue.items[0].level).toBe(2);
		expect(l2Queue.items[0].slug).toBe(COMPENDIUM_SECTIONS[0].slug);
	});
});
