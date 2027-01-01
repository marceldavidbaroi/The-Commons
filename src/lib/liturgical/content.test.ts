import { describe, it, expect } from 'vitest';
import { SEASONS, SEASON_ORDER } from './data/seasons';
import { FIXED_EVENTS } from './data/fixed-events';
import { O_ANTIPHONS } from './data/devotions';
import { LECTIONARY, getReadings } from './data/lectionary';
import { PRAYERS, LIBRARY_CATEGORIES, getPrayer, getSeasonGuide } from './content';
import { getLiturgicalDay, getSeasonBoundaries, addDays } from './engine';
import { formatCitationBangla } from './utils';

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

	it('loads all 21 bilingual prayer Markdown files with valid slots and CBCB Bengali terminology', () => {
		const validSlots = new Set(['morning', 'midday', 'evening', 'night', 'anytime']);
		const slugs = Object.keys(PRAYERS);
		expect(slugs.length).toBe(21);
		for (const slug of slugs) {
			const prayer = getPrayer(slug)!;
			expect(prayer.title_en.length).toBeGreaterThan(0);
			expect(prayer.title_bn.length).toBeGreaterThan(0);
			expect(prayer.body).toContain('### English');
			expect(prayer.body).toContain('### বাংলা');
			if (prayer.slot) {
				expect(validSlots.has(prayer.slot), `Invalid slot "${prayer.slot}" in ${slug}`).toBe(true);
			}
			const combinedBn = `${prayer.title_bn}\n${prayer.summary_bn}\n${prayer.body}`;
			expect(combinedBn, `Non-CBCB term "মেরী" in ${slug}`).not.toContain('মেরী');
			expect(combinedBn, `Non-CBCB term "গীতসংহিতা" in ${slug}`).not.toContain('গীতসংহিতা');
		}
	});

	it('resolves prayer_slugs referenced by devotions.ts and engine devotions (excluding Phase 4C pending)', () => {
		const pendingPhase4C = new Set(['o-antiphons', 'stations-of-the-cross']);
		const slugs = new Set<string>();
		for (const entry of Object.values(O_ANTIPHONS)) {
			if (entry.prayer_slug) slugs.add(entry.prayer_slug);
		}
		// Spot-check engine devotion slugs from Novenas
		for (const iso of ['2026-04-03', '2026-05-15']) {
			const day = getLiturgicalDay(iso);
			for (const dev of day.devotions) {
				if (dev.prayer_slug) slugs.add(dev.prayer_slug);
			}
		}
		for (const slug of slugs) {
			if (pendingPhase4C.has(slug)) continue;
			expect(getPrayer(slug), `Missing devotion prayer "${slug}"`).toBeDefined();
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

	it('resolves all seasonal weekdays across 2025–2027 with valid Bangla citations (Phase 1G)', () => {
		const seasonalSeasons = new Set(['advent', 'christmas', 'lent', 'triduum', 'easter']);
		for (const year of [2025, 2026, 2027]) {
			let cur = `${year}-01-01`;
			while (cur.startsWith(String(year))) {
				const day = getLiturgicalDay(cur, {
					fixedEvents: FIXED_EVENTS,
					lectionary: LECTIONARY
				});
				if (seasonalSeasons.has(day.season)) {
					expect(
						day.readings,
						`Missing seasonal readings for ${cur} (${day.lectionaryKey})`
					).toBeDefined();
					expect(day.readings!.first.length).toBeGreaterThan(0);
					expect(day.readings!.psalm.length).toBeGreaterThan(0);
					expect(day.readings!.gospel.length).toBeGreaterThan(0);

					for (const ref of [
						day.readings!.first,
						day.readings!.psalm,
						day.readings!.second,
						day.readings!.gospel
					]) {
						if (!ref) continue;
						const bn = formatCitationBangla(ref);
						expect(bn, `Unmapped English book code in "${ref}" -> "${bn}"`).not.toMatch(
							/^([০-৯]?\s*[A-Za-z]{2,})/
						);
					}
				}
				cur = addDays(cur, 1);
			}
		}
	});

	it('resolves all Ordinary Time Year I weekdays (Weeks 1–34 & 2025/2027) with valid Bangla citations (Phase 2G)', () => {
		const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
		let count = 0;
		for (let week = 1; week <= 34; week++) {
			for (const d of days) {
				const key = `ORD_${week}_${d}_I`;
				const ref = getReadings(key);
				expect(ref, `Missing key ${key}`).toBeDefined();
				expect(ref!.first.length).toBeGreaterThan(0);
				expect(ref!.psalm.length).toBeGreaterThan(0);
				expect(ref!.gospel.length).toBeGreaterThan(0);
				for (const cite of [ref!.first, ref!.psalm, ref!.gospel]) {
					const bn = formatCitationBangla(cite);
					expect(bn, `Unmapped English book code in "${cite}" -> "${bn}"`).not.toMatch(
						/^([০-৯]?\s*[A-Za-z]{2,})/
					);
				}
				count++;
			}
		}
		expect(count).toBe(204);

		for (const year of [2025, 2027]) {
			let cur = `${year}-01-01`;
			while (cur.startsWith(String(year))) {
				const day = getLiturgicalDay(cur, {
					fixedEvents: FIXED_EVENTS,
					lectionary: LECTIONARY
				});
				if (day.season === 'ordinary_1' || day.season === 'ordinary_2') {
					expect(
						day.readings,
						`Missing Ordinary Time Year I readings for ${cur} (${day.lectionaryKey})`
					).toBeDefined();
				}
				cur = addDays(cur, 1);
			}
		}
	});

	it('resolves all Ordinary Time Year II weekdays (Weeks 1–34 & 2026) with valid Bangla citations (Phase 3G)', () => {
		const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
		let count = 0;
		for (let week = 1; week <= 34; week++) {
			for (const d of days) {
				const key = `ORD_${week}_${d}_II`;
				const ref = getReadings(key);
				expect(ref, `Missing key ${key}`).toBeDefined();
				expect(ref!.first.length).toBeGreaterThan(0);
				expect(ref!.psalm.length).toBeGreaterThan(0);
				expect(ref!.gospel.length).toBeGreaterThan(0);
				for (const cite of [ref!.first, ref!.psalm, ref!.gospel]) {
					const bn = formatCitationBangla(cite);
					expect(bn, `Unmapped English book code in "${cite}" -> "${bn}"`).not.toMatch(
						/^([০-৯]?\s*[A-Za-z]{2,})/
					);
				}
				count++;
			}
		}
		expect(count).toBe(204);

		for (const year of [2026, 2028]) {
			let cur = `${year}-01-01`;
			while (cur.startsWith(String(year))) {
				const day = getLiturgicalDay(cur, {
					fixedEvents: FIXED_EVENTS,
					lectionary: LECTIONARY
				});
				if (day.season === 'ordinary_1' || day.season === 'ordinary_2') {
					expect(
						day.readings,
						`Missing Ordinary Time Year II readings for ${cur} (${day.lectionaryKey})`
					).toBeDefined();
				}
				cur = addDays(cur, 1);
			}
		}
	});

	it('resolves all fixed-event lectionary_key references and feast readings with valid Bangla citations (Phase 4E)', () => {
		const allEvents = Object.values(FIXED_EVENTS).flatMap((val) =>
			Array.isArray(val) ? val : [val]
		);
		const keyedEvents = allEvents.filter((ev) => Boolean(ev.lectionary_key));
		expect(keyedEvents.length).toBe(35);

		for (const ev of keyedEvents) {
			const key = ev.lectionary_key!;
			const ref = getReadings(key);
			expect(ref, `Missing LECTIONARY entry for ${ev.dateKey} (${key})`).toBeDefined();
			expect(ref!.first.length).toBeGreaterThan(0);
			expect(ref!.psalm.length).toBeGreaterThan(0);
			expect(ref!.gospel.length).toBeGreaterThan(0);

			for (const cite of [ref!.first, ref!.psalm, ref!.second, ref!.gospel]) {
				if (!cite) continue;
				const bn = formatCitationBangla(cite);
				expect(bn, `Unmapped English book code in "${cite}" -> "${bn}"`).not.toMatch(
					/^([০-৯]?\s*[A-Za-z]{2,})/
				);
			}
		}

		// Spot-check fixed Solemnities & Feasts through getLiturgicalDay
		const feastDates: Array<[string, string]> = [
			['2026-01-25', 'CONVERSION_OF_PAUL'],
			['2026-02-02', 'PRESENTATION_OF_LORD'],
			['2026-03-19', 'ST_JOSEPH'],
			['2026-03-25', 'ANNUNCIATION'],
			['2026-06-24', 'NATIVITY_JOHN_BAPTIST'],
			['2026-06-29', 'PETER_AND_PAUL'],
			['2026-08-15', 'ASSUMPTION'],
			['2026-11-01', 'ALL_SAINTS'],
			['2026-11-02', 'ALL_SOULS'],
			['2026-12-08', 'IMMACULATE_CONCEPTION']
		];
		for (const [iso, expectedKey] of feastDates) {
			const day = getLiturgicalDay(iso, {
				fixedEvents: FIXED_EVENTS,
				lectionary: LECTIONARY
			});
			expect(day.lectionaryKey, `Unexpected key for ${iso}`).toBe(expectedKey);
			expect(day.readings, `Missing readings for ${iso} (${expectedKey})`).toBeDefined();
		}
	});

	it('resolves valid readings for 100% of days across 2025–2030 and maps every LECTIONARY citation to Bangla (Phase 5A)', () => {
		const missingDays: string[] = [];
		let totalDays = 0;

		for (let year = 2025; year <= 2030; year++) {
			let cur = `${year}-01-01`;
			while (cur.startsWith(String(year))) {
				totalDays++;
				const day = getLiturgicalDay(cur, {
					fixedEvents: FIXED_EVENTS,
					lectionary: LECTIONARY
				});
				if (
					!day.readings ||
					!day.readings.first.trim() ||
					!day.readings.psalm.trim() ||
					!day.readings.gospel.trim()
				) {
					missingDays.push(`${cur} (${day.season} W${day.seasonWeek} / ${day.lectionaryKey})`);
				}
				cur = addDays(cur, 1);
			}
		}

		expect(totalDays).toBe(2191); // 6 years including leap year 2028
		expect(missingDays, `Missing readings:\n${missingDays.join('\n')}`).toEqual([]);

		// Every FIXED_EVENTS lectionary_key must exist in LECTIONARY
		const missingFixedKeys: string[] = [];
		for (const val of Object.values(FIXED_EVENTS)) {
			const list = Array.isArray(val) ? val : [val];
			for (const ev of list) {
				if (ev.lectionary_key && !getReadings(ev.lectionary_key)) {
					missingFixedKeys.push(`${ev.dateKey}: ${ev.lectionary_key}`);
				}
			}
		}
		expect(missingFixedKeys).toEqual([]);

		// Every citation in the entire LECTIONARY must map to a Catholic Bengali book name
		const unmappedCitations: string[] = [];
		for (const [key, ref] of Object.entries(LECTIONARY)) {
			for (const cite of [ref.first, ref.psalm, ref.second, ref.gospel]) {
				if (!cite) continue;
				const bn = formatCitationBangla(cite);
				if (/^([০-৯]?\s*[A-Za-z]{2,})/.test(bn)) {
					unmappedCitations.push(`${key}: "${cite}" -> "${bn}"`);
				}
			}
		}
		expect(unmappedCitations).toEqual([]);
	});
});
