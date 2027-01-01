import { describe, it, expect } from 'vitest';
import {
	CATECHISM_LESSONS,
	CATECHISM_STAGES,
	COMPENDIUM_FORMULAS,
	COMPENDIUM_QAS,
	SCRIPTURE_VERSES,
	getAdjacentLessons,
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
});
