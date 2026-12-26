import { describe, it, expect } from 'vitest';
import { SEASONS, SEASON_ORDER } from './data/seasons';
import { FIXED_EVENTS } from './data/fixed-events';
import { LECTIONARY, getReadings } from './data/lectionary';
import { PRAYERS, LIBRARY_CATEGORIES, getPrayer, getSeasonGuide } from './content';
import { getLiturgicalDay, getSeasonBoundaries, addDays } from './engine';

describe('Liturgical Content & Data — Phase 2A', () => {
	it('defines all 7 seasons with valid study guides', () => {
		expect(SEASON_ORDER).toHaveLength(7);
		for (const id of SEASON_ORDER) {
			const meta = SEASONS[id];
			expect(meta).toBeDefined();
			expect(meta.name_en.length).toBeGreaterThan(0);
			expect(meta.name_bn.length).toBeGreaterThan(0);
			expect(meta.hex).toMatch(/^#[0-9A-F]{6}$/i);

			const guide = getSeasonGuide(meta.study_slug);
			expect(guide, `Missing study guide for ${meta.study_slug}`).toBeDefined();
			expect(guide!.body.length).toBeGreaterThan(50);
		}
	});

	it('loads all 8 bilingual prayer Markdown files', () => {
		const slugs = Object.keys(PRAYERS);
		expect(slugs.length).toBe(8);
		for (const slug of slugs) {
			const prayer = getPrayer(slug)!;
			expect(prayer.title_en.length).toBeGreaterThan(0);
			expect(prayer.title_bn.length).toBeGreaterThan(0);
			expect(prayer.body).toContain('### English');
			expect(prayer.body).toContain('### বাংলা');
		}
	});

	it('resolves every prayer_slug and dateKey in full FIXED_EVENTS calendar', () => {
		const entries = Object.entries(FIXED_EVENTS);
		const allEvents = entries.flatMap(([, val]) => (Array.isArray(val) ? val : [val]));
		expect(allEvents.length).toBeGreaterThanOrEqual(170);

		for (const [key, val] of entries) {
			expect(key).toMatch(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
			const list = Array.isArray(val) ? val : [val];
			for (const event of list) {
				expect(event.dateKey).toBe(key);
				expect(event.title_en.length).toBeGreaterThan(0);
				expect(event.title_bn.length).toBeGreaterThan(0);
				if (event.prayer_slug) {
					expect(getPrayer(event.prayer_slug), `Missing prayer ${event.prayer_slug}`).toBeDefined();
				}
			}
		}
	});

	it('validates all LECTIONARY entries and resolves readings for every Sunday & major feast in 2026', () => {
		const keys = Object.keys(LECTIONARY);
		expect(keys.length).toBeGreaterThanOrEqual(170);

		for (const key of keys) {
			const ref = getReadings(key)!;
			expect(ref.first.length).toBeGreaterThan(0);
			expect(ref.psalm.length).toBeGreaterThan(0);
			expect(ref.gospel.length).toBeGreaterThan(0);
		}

		// Every Sunday in 2026 whose temporal celebration wins (or major movable feast) must resolve readings
		const b = getSeasonBoundaries(2026);
		const majorDates = [
			b.ashWednesday,
			b.holyThursday,
			b.goodFriday,
			b.holySaturday,
			b.easterSunday,
			b.ascension,
			b.pentecost,
			b.trinitySunday,
			b.corpusChristi,
			b.sacredHeart,
			b.christTheKing
		];
		for (const d of majorDates) {
			const day = getLiturgicalDay(d, { fixedEvents: FIXED_EVENTS, lectionary: LECTIONARY });
			expect(day.readings, `Missing readings for ${d} (${day.lectionaryKey})`).toBeDefined();
		}

		let cur = '2026-01-01';
		for (let i = 0; i < 365; i++) {
			const day = getLiturgicalDay(cur, { fixedEvents: FIXED_EVENTS, lectionary: LECTIONARY });
			if (day.dayOfWeek === 0 && day.celebration.source === 'temporal') {
				expect(day.readings, `Missing Sunday readings for ${cur} (${day.lectionaryKey})`).toBeDefined();
			}
			cur = addDays(cur, 1);
		}
	});

	it('integrates FIXED_EVENTS and LECTIONARY with getLiturgicalDay', () => {
		const christmas = getLiturgicalDay('2026-12-25', {
			fixedEvents: FIXED_EVENTS,
			lectionary: LECTIONARY
		});
		expect(christmas.season).toBe('christmas');
		expect(christmas.celebration.rank).toBe('solemnity');
		expect(christmas.celebration.prayer_slug).toBe('angelus');
		expect(christmas.readings?.gospel).toBe('John 1:1-18');

		for (const iso of ['2026-12-26', '2026-12-27', '2026-12-28', '2027-01-01']) {
			const day = getLiturgicalDay(iso, { fixedEvents: FIXED_EVENTS, lectionary: LECTIONARY });
			expect(day.readings, `Missing readings for ${iso}`).toBeDefined();
		}
	});

	it('loads all 20 apostles and followers in the Library with valid feast_date keys', () => {
		const apostlesCat = LIBRARY_CATEGORIES.find((c) => c.id === 'apostles');
		expect(apostlesCat).toBeDefined();
		expect(apostlesCat!.entries).toHaveLength(20);
		const twelve = apostlesCat!.entries.filter((e) => e.role === 'apostle');
		const followers = apostlesCat!.entries.filter((e) => e.role === 'follower');
		expect(twelve).toHaveLength(12);
		expect(followers).toHaveLength(8);
		for (const entry of apostlesCat!.entries) {
			expect(entry.title_en.length).toBeGreaterThan(0);
			expect(entry.title_bn.length).toBeGreaterThan(0);
			if (entry.feast_date) {
				expect(FIXED_EVENTS[entry.feast_date], `Missing FIXED_EVENTS for ${entry.slug}`).toBeDefined();
			}
		}
	});

	it('loads all Holy Land, Apostle, & Follower mission map stops with from_to, modern_name, and period', () => {
		const mapCat = LIBRARY_CATEGORIES.find((c) => c.id === 'map');
		expect(mapCat).toBeDefined();
		const jesusStops = mapCat!.entries.filter((e) => (e.map_group ?? 'jesus') === 'jesus');
		const apostleStops = mapCat!.entries.filter((e) => e.map_group === 'apostles');
		const followerStops = mapCat!.entries.filter((e) => e.map_group === 'followers');
		expect(jesusStops).toHaveLength(10);
		expect(apostleStops).toHaveLength(12);
		expect(followerStops).toHaveLength(8);
		for (const stop of mapCat!.entries) {
			expect(stop.from_to).toBeDefined();
			expect(stop.modern_name).toBeDefined();
			expect(stop.period).toBeDefined();
			expect(stop.title_bn.length).toBeGreaterThan(0);
		}
	});
});
