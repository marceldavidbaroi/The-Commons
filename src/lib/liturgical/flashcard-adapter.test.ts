import { describe, expect, it } from 'vitest';
import { getLiturgicalDay } from './engine';
import { FIXED_EVENTS } from './data/fixed-events';
import { SEASONS } from './data/seasons';
import { PRAYERS } from './content';
import {
	buildDayFlashcardPayload,
	buildPrayerFlashcardPayload,
	buildSeasonFlashcardPayload
} from './flashcard-adapter';

describe('flashcard-adapter', () => {
	it('maps a LiturgicalDay celebration into Front/Back fields', () => {
		const day = getLiturgicalDay('2026-03-19', { fixedEvents: FIXED_EVENTS });
		const payload = buildDayFlashcardPayload(day);
		expect(payload.front).toContain('03-19');
		expect(payload.front).toContain('Solemnity');
		expect(payload.back).toContain('Vestment: white');
		expect(payload.tags).toContain('liturgical');
		expect(payload.tags).toContain('saint');
	});

	it('maps a SeasonMeta into Front/Back fields', () => {
		const payload = buildSeasonFlashcardPayload(SEASONS.advent);
		expect(payload.front).toBe('Advent (purple)');
		expect(payload.back).toContain(SEASONS.advent.name_bn);
		expect(payload.back).toContain(SEASONS.advent.theme_en);
		expect(payload.tags).toEqual(['liturgical', 'season', 'advent']);
	});

	it('maps a PrayerDoc into Front/Back fields', () => {
		const prayer = PRAYERS.angelus;
		expect(prayer).toBeDefined();
		const payload = buildPrayerFlashcardPayload(prayer);
		expect(payload.front).toContain(prayer.title_en);
		expect(payload.back.length).toBeGreaterThan(20);
		expect(payload.tags).toContain('prayer');
	});
});
