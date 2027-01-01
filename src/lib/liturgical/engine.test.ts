import { describe, it, expect } from 'vitest';
import {
	computeEasterSunday,
	computeAdvent1,
	getSeasonBoundaries,
	getLiturgicalYear,
	getSundayCycle,
	getWeekdayCycle,
	getRosaryMystery,
	getLiturgicalDay,
	getLiturgicalMonth,
	resolvePrecedence,
	addDays
} from './engine';
import type { CelebrationCandidate, FixedEvent } from './types';

describe('Liturgical Engine — Phase 1', () => {
	describe('FR-1: Gregorian Computus (Easter Sunday)', () => {
		it.each([
			[1818, '1818-03-22'], // Earliest possible Easter
			[1943, '1943-04-25'], // Latest possible Easter
			[2008, '2008-03-23'], // Very early Easter (leap year)
			[2016, '2016-03-27'], // Leap year, Mar 27
			[2024, '2024-03-31'], // Leap year
			[2025, '2025-04-20'],
			[2026, '2026-04-05'],
			[2027, '2027-03-28'],
			[2038, '2038-04-25'], // Latest possible Easter
			[2285, '2285-03-22']  // Earliest possible Easter
		])('computes Easter Sunday for %i as %s', (year, expected) => {
			expect(computeEasterSunday(year)).toBe(expected);
		});
	});

	describe('FR-1: Season Boundaries & Anchor Dates', () => {
		it('computes 2026 boundaries accurately', () => {
			const b = getSeasonBoundaries(2026);
			expect(b.epiphany).toBe('2026-01-06');
			expect(b.baptismOfTheLord).toBe('2026-01-11'); // Sunday after Tue Jan 6
			expect(b.ordinary1Start).toBe('2026-01-12');
			expect(b.ashWednesday).toBe('2026-02-18');
			expect(b.lent1).toBe('2026-02-22');
			expect(b.palmSunday).toBe('2026-03-29');
			expect(b.holyThursday).toBe('2026-04-02');
			expect(b.goodFriday).toBe('2026-04-03');
			expect(b.holySaturday).toBe('2026-04-04');
			expect(b.easterSunday).toBe('2026-04-05');
			expect(b.divineMercySunday).toBe('2026-04-12');
			expect(b.ascension).toBe('2026-05-14');
			expect(b.pentecost).toBe('2026-05-24');
			expect(b.ordinary2Start).toBe('2026-05-25');
			expect(b.trinitySunday).toBe('2026-05-31');
			expect(b.corpusChristi).toBe('2026-06-04');
			expect(b.sacredHeart).toBe('2026-06-12');
			expect(b.christTheKing).toBe('2026-11-22');
			expect(b.advent1).toBe('2026-11-29');
			expect(b.christmas).toBe('2026-12-25');
		});

		it('computes Advent 1 across all 7 weekdays of Nov 27', () => {
			// Nov 27..Dec 3
			expect(computeAdvent1(2022)).toBe('2022-11-27'); // Nov 27 = Sun
			expect(computeAdvent1(2023)).toBe('2023-12-03'); // Nov 27 = Mon
			expect(computeAdvent1(2024)).toBe('2024-12-01'); // Nov 27 = Wed
			expect(computeAdvent1(2025)).toBe('2025-11-30'); // Nov 27 = Thu
			expect(computeAdvent1(2026)).toBe('2026-11-29'); // Nov 27 = Fri
			expect(computeAdvent1(2027)).toBe('2027-11-28'); // Nov 27 = Sat
		});

		it('handles Baptism of the Lord when Epiphany is transferred to Sunday Jan 7 or Jan 8', () => {
			// 2024: Jan 1 is Mon -> Sunday between Jan 2-8 is Jan 7 -> Baptism is Monday Jan 8
			const b2024 = getSeasonBoundaries(2024, { epiphanyOnSunday: true });
			expect(b2024.epiphany).toBe('2024-01-07');
			expect(b2024.baptismOfTheLord).toBe('2024-01-08');
			expect(b2024.ordinary1Start).toBe('2024-01-09');

			// 2023: Jan 1 is Sun -> Sunday between Jan 2-8 is Jan 8 -> Baptism is Monday Jan 9
			const b2023 = getSeasonBoundaries(2023, { epiphanyOnSunday: true });
			expect(b2023.epiphany).toBe('2023-01-08');
			expect(b2023.baptismOfTheLord).toBe('2023-01-09');

			// 2026: Jan 1 is Thu -> Sunday between Jan 2-8 is Jan 4 -> Baptism is Sunday Jan 11
			const b2026 = getSeasonBoundaries(2026, { epiphanyOnSunday: true });
			expect(b2026.epiphany).toBe('2026-01-04');
			expect(b2026.baptismOfTheLord).toBe('2026-01-11');
		});

		it('handles leap year 2024 boundaries cleanly', () => {
			const b = getSeasonBoundaries(2024);
			expect(b.ashWednesday).toBe('2024-02-14'); // 46 days before Mar 31 (includes Feb 29)
			expect(addDays(b.ashWednesday, 46)).toBe('2024-03-31');
		});
	});

	describe('FR-2: Sunday & Weekday Cycle Determination', () => {
		it('advances Sunday cycle on the 1st Sunday of Advent', () => {
			// 2025-11-29 is Saturday of Week 34 (still Liturgical Year 2025 -> Cycle C)
			expect(getLiturgicalYear('2025-11-29')).toBe(2025);
			expect(getSundayCycle(2025)).toBe('C');

			// 2025-11-30 is Advent 1 (Liturgical Year 2026 -> Cycle A)
			expect(getLiturgicalYear('2025-11-30')).toBe(2026);
			expect(getSundayCycle(2026)).toBe('A');

			// 2026-11-29 is Advent 1 (Liturgical Year 2027 -> Cycle B)
			expect(getLiturgicalYear('2026-11-29')).toBe(2027);
			expect(getSundayCycle(2027)).toBe('B');
		});

		it('computes Weekday cycle from calendar year parity', () => {
			expect(getWeekdayCycle(2025)).toBe('I');
			expect(getWeekdayCycle(2026)).toBe('II');
			expect(getWeekdayCycle(2027)).toBe('I');
		});
	});

	describe('FR-3: Rosary Mystery Mapping', () => {
		it('maps every weekday deterministically', () => {
			expect(getRosaryMystery(0).type).toBe('glorious'); // Sun
			expect(getRosaryMystery(1).type).toBe('joyful');   // Mon
			expect(getRosaryMystery(2).type).toBe('sorrowful'); // Tue
			expect(getRosaryMystery(3).type).toBe('glorious'); // Wed
			expect(getRosaryMystery(4).type).toBe('luminous'); // Thu
			expect(getRosaryMystery(5).type).toBe('sorrowful'); // Fri
			expect(getRosaryMystery(6).type).toBe('joyful');   // Sat
		});

		it('applies seasonal Sunday Rosary overrides and Bhokti Puspo Bengali names', () => {
			expect(getRosaryMystery(0, 'advent').type).toBe('joyful');
			expect(getRosaryMystery(0, 'christmas').type).toBe('joyful');
			expect(getRosaryMystery(0, 'lent').type).toBe('sorrowful');
			expect(getRosaryMystery(0, 'ordinary_2').type).toBe('glorious');
			expect(getRosaryMystery(0).name_bn).toBe('গৌরবময় নিগূঢ়তত্ত্ব');
			expect(getRosaryMystery(2).name_bn).toBe('শোকময় নিগূঢ়তত্ত্ব');
			expect(getRosaryMystery(4).name_bn).toBe('জ্যোতির্ময় নিগূঢ়তত্ত্ব');
		});
	});

	describe('Season Transitions, Rose Sundays & Week Numbers', () => {
		it('assigns Rose vestment color on Gaudete and Laetare Sundays', () => {
			// 2026 Lent 4 (Laetare): Easter Apr 5 - 21 days = Mar 15
			const laetare = getLiturgicalDay('2026-03-15');
			expect(laetare.season).toBe('lent');
			expect(laetare.seasonWeek).toBe(4);
			expect(laetare.celebration.color).toBe('rose');

			// 2026 Advent 3 (Gaudete): Advent 1 Nov 29 + 14 days = Dec 13
			const gaudete = getLiturgicalDay('2026-12-13');
			expect(gaudete.season).toBe('advent');
			expect(gaudete.seasonWeek).toBe(3);
			expect(gaudete.celebration.color).toBe('rose');
		});

		it('computes Ordinary Time II week numbers counting back from Week 34 (Christ the King)', () => {
			// 2026 Christ the King = Nov 22 -> Week 34
			const ctk = getLiturgicalDay('2026-11-22');
			expect(ctk.season).toBe('ordinary_2');
			expect(ctk.seasonWeek).toBe(34);
			expect(ctk.celebration.id).toBe('christ_the_king');

			// Saturday before Advent 1 (Nov 28) is still Week 34
			const sat34 = getLiturgicalDay('2026-11-28');
			expect(sat34.season).toBe('ordinary_2');
			expect(sat34.seasonWeek).toBe(34);

			// Monday after Pentecost (May 25, 2026) -> Week 8
			const monAfterPentecost = getLiturgicalDay('2026-05-25');
			expect(monAfterPentecost.season).toBe('ordinary_2');
			expect(monAfterPentecost.seasonWeek).toBe(8);
		});

		it('resolves all 366 days of leap year 2024 without errors', () => {
			let cur = '2024-01-01';
			const seenSeasons = new Set<string>();
			for (let i = 0; i < 366; i++) {
				const day = getLiturgicalDay(cur);
				seenSeasons.add(day.season);
				expect(day.date).toBe(cur);
				cur = addDays(cur, 1);
			}
			expect(seenSeasons.size).toBe(7);
		});
	});

	describe('FR-4: Precedence Resolution', () => {
		const stJoseph: FixedEvent = {
			dateKey: '03-19',
			rank: 'solemnity',
			color: 'white',
			title_en: 'Saint Joseph, Spouse of the Blessed Virgin Mary',
			title_bn: 'সাধু যোসেফ',
			one_liner_en: 'Patron of the Universal Church.',
			one_liner_bn: 'সর্বজনীন মণ্ডলীর রক্ষক।'
		};

		const annunciation: FixedEvent = {
			dateKey: '03-25',
			rank: 'solemnity',
			color: 'white',
			title_en: 'The Annunciation of the Lord',
			title_bn: 'প্রভুর মঙ্গলবাণী পর্ব',
			one_liner_en: 'The Word became flesh.',
			one_liner_bn: 'বাণী দেহ ধারণ করলেন।'
		};

		const stPatrick: FixedEvent = {
			dateKey: '03-17',
			rank: 'optional_memorial',
			color: 'white',
			title_en: 'Saint Patrick, Bishop',
			title_bn: 'সাধু প্যাট্রিক',
			one_liner_en: 'Apostle of Ireland.',
			one_liner_bn: 'আয়ারল্যান্ডের প্রেরিত।'
		};

		const stJohnBosco: FixedEvent = {
			dateKey: '01-31',
			rank: 'obligatory_memorial',
			color: 'white',
			title_en: 'Saint John Bosco, Priest',
			title_bn: 'সাধু জন বস্কো',
			one_liner_en: 'Father and teacher of youth.',
			one_liner_bn: 'যুবকদের পিতা ও শিক্ষক।'
		};

		it('Triduum supersedes a Solemnity (e.g. Annunciation on Good Friday 2016-03-25)', () => {
			const day = getLiturgicalDay('2016-03-25', {
				fixedEvents: { '03-25': annunciation }
			});
			expect(day.season).toBe('triduum');
			expect(day.celebration.id).toBe('good_friday');
			expect(day.celebration.rank).toBe('triduum');
			expect(day.displaced).toHaveLength(1);
			expect(day.displaced[0].title_en).toBe(annunciation.title_en);
		});

		it('Solemnity supersedes an Ordinary Time Sunday', () => {
			const ordSun: CelebrationCandidate = {
				id: 'ord_sun',
				rank: 'ordinary_sunday',
				color: 'green',
				title_en: 'Sunday in Ordinary Time',
				title_bn: 'সাধারণ কালের রবিবার',
				source: 'temporal'
			};
			const sol: CelebrationCandidate = {
				id: 'peter_paul',
				rank: 'solemnity',
				color: 'red',
				title_en: 'Saints Peter and Paul',
				title_bn: 'সাধু পিতর ও পৌল',
				source: 'sanctoral'
			};
			const res = resolvePrecedence([ordSun, sol], 'ordinary_2');
			expect(res.celebration.id).toBe('peter_paul');
			expect(res.displaced.map((d) => d.id)).toEqual(['ord_sun']);
		});

		it('Solemnity supersedes a Lenten weekday (St. Joseph on 2026-03-19)', () => {
			const day = getLiturgicalDay('2026-03-19', {
				fixedEvents: { '03-19': stJoseph }
			});
			expect(day.season).toBe('lent');
			expect(day.celebration.title_en).toBe(stJoseph.title_en);
			expect(day.celebration.color).toBe('white');
		});

		it('Lenten ferial supersedes memorials and records them as displaced/commemorated', () => {
			// 2026-03-17 is Tuesday of Lent Week 4
			const day = getLiturgicalDay('2026-03-17', {
				fixedEvents: { '03-17': stPatrick }
			});
			expect(day.season).toBe('lent');
			expect(day.celebration.rank).toBe('ferial');
			expect(day.celebration.color).toBe('purple');
			expect(day.displaced).toHaveLength(1);
			expect(day.displaced[0].title_en).toBe(stPatrick.title_en);
		});

		it('Obligatory Memorial supersedes an Ordinary Time weekday', () => {
			// 2026-01-31 is Saturday of Ordinary Time Week 3
			const day = getLiturgicalDay('2026-01-31', {
				fixedEvents: { '01-31': stJohnBosco }
			});
			expect(day.season).toBe('ordinary_1');
			expect(day.celebration.title_en).toBe(stJohnBosco.title_en);
			expect(day.celebration.rank).toBe('obligatory_memorial');
		});
	});

	describe('Monthly Grid Generation', () => {
		it('generates 29 days for Feb 2024 (leap) and 28 days for Feb 2025', () => {
			expect(getLiturgicalMonth(2024, 2)).toHaveLength(29);
			expect(getLiturgicalMonth(2025, 2)).toHaveLength(28);
		});
	});

	describe('Holy Family Computation', () => {
		it('falls on Sunday within Octave (2026-12-27) and Dec 30 when Christmas is Sunday (2022-12-30)', () => {
			expect(getSeasonBoundaries(2026).holyFamily).toBe('2026-12-27');
			expect(getSeasonBoundaries(2022).holyFamily).toBe('2022-12-30');
			const hf2022 = getLiturgicalDay('2022-12-30');
			expect(hf2022.celebration.id).toBe('holy_family');
			expect(hf2022.celebration.rank).toBe('feast');
		});
	});

	describe('Phase 1: Mass Rules, Observances & Devotions (2025–2028)', () => {
		const stJosephSolemnity: FixedEvent = {
			dateKey: '03-19',
			rank: 'solemnity',
			color: 'white',
			title_en: 'Saint Joseph, Spouse of the Blessed Virgin Mary',
			title_bn: 'সাধু যোসেফ',
			one_liner_en: 'Patron of the Universal Church.',
			one_liner_bn: 'সর্বজনীন গির্জার আশ্রয়দাতা।'
		};

		it('overrides Friday abstinence when a Solemnity falls on a Lenten Friday (2027-03-19 St. Joseph)', () => {
			const day = getLiturgicalDay('2027-03-19', {
				fixedEvents: { '03-19': stJosephSolemnity }
			});
			expect(day.season).toBe('lent');
			expect(day.dayOfWeek).toBe(5); // Friday
			expect(day.celebration.rank).toBe('solemnity');
			expect(day.observances.fasting).toBe('none');
			expect(day.observances.abstinenceDispensed).toBe(true);
			expect(day.massRules.gloria).toBe(true);
			expect(day.massRules.creed).toBe(true);
			expect(day.massRules.acclamation).toBe('lenten');
		});

		it('computes Ash Wednesday & Good Friday fast_and_abstain and Lenten Friday abstain across 2025–2028', () => {
			for (const year of [2025, 2026, 2027, 2028]) {
				const b = getSeasonBoundaries(year);
				const ashWed = getLiturgicalDay(b.ashWednesday);
				expect(ashWed.observances.fasting).toBe('fast_and_abstain');
				expect(ashWed.psalterWeek).toBe(4);
				expect(ashWed.massRules.gloria).toBe(false);
				expect(ashWed.massRules.acclamation).toBe('lenten');

				const goodFri = getLiturgicalDay(b.goodFriday);
				expect(goodFri.observances.fasting).toBe('fast_and_abstain');
				expect(goodFri.massRules.gloria).toBe(false);
				expect(goodFri.massRules.acclamation).toBe('lenten');
			}

			// Ordinary Lenten Friday (2026-03-13) has abstain + Stations of the Cross
			const lentFri = getLiturgicalDay('2026-03-13');
			expect(lentFri.season).toBe('lent');
			expect(lentFri.dayOfWeek).toBe(5);
			expect(lentFri.observances.fasting).toBe('abstain');
			expect(lentFri.observances.abstinenceDispensed).toBeUndefined();
			expect(lentFri.devotions.some((d) => d.id === 'stations-of-the-cross')).toBe(true);
		});

		it('suppresses Gloria & Alleluia in Lent while preserving them outside Advent/Lent and on Easter/Sequences', () => {
			// Lent Sunday (2026-03-08)
			const lentSun = getLiturgicalDay('2026-03-08');
			expect(lentSun.massRules.gloria).toBe(false);
			expect(lentSun.massRules.creed).toBe(true);
			expect(lentSun.massRules.acclamation).toBe('lenten');

			// Advent Sunday (2026-12-06)
			const adventSun = getLiturgicalDay('2026-12-06');
			expect(adventSun.massRules.gloria).toBe(false);
			expect(adventSun.massRules.creed).toBe(true);
			expect(adventSun.massRules.acclamation).toBe('alleluia');

			// Easter Sunday, Pentecost, Corpus Christi, Our Lady of Sorrows
			const b2026 = getSeasonBoundaries(2026);
			const easter = getLiturgicalDay(b2026.easterSunday);
			expect(easter.massRules.gloria).toBe(true);
			expect(easter.massRules.creed).toBe(true);
			expect(easter.massRules.sequence).toBe('victimae_paschali');

			const pentecost = getLiturgicalDay(b2026.pentecost);
			expect(pentecost.massRules.sequence).toBe('veni_sancte');

			const corpus = getLiturgicalDay(b2026.corpusChristi);
			expect(corpus.massRules.sequence).toBe('lauda_sion');
			expect(corpus.observances.isHolyDayOfObligation).toBe(true);
			expect(corpus.observances.isRegionalTransferable).toBe(true);

			const sorrows = getLiturgicalDay('2026-09-15');
			expect(sorrows.massRules.sequence).toBe('stabat_mater');
		});

		it('resolves all 7 O Antiphons (Dec 17–23) and Advent Wreath themes', () => {
			for (let d = 17; d <= 23; d++) {
				const day = getLiturgicalDay(`2026-12-${d}`);
				expect(day.devotions.some((dev) => dev.id === `o-antiphon-12-${d}`)).toBe(true);
				expect(day.devotions.some((dev) => dev.id.startsWith('advent-wreath-w'))).toBe(true);
			}
			const dec16 = getLiturgicalDay('2026-12-16');
			expect(dec16.devotions.some((dev) => dev.id.startsWith('o-antiphon-'))).toBe(false);
		});

		it('computes Divine Mercy and Pentecost Novena day counts (1..9) across 2025–2028', () => {
			for (const year of [2025, 2026, 2027, 2028]) {
				const b = getSeasonBoundaries(year);
				const dmStart = getLiturgicalDay(b.goodFriday);
				const dmEnd = getLiturgicalDay(addDays(b.divineMercySunday, -1));
				expect(dmStart.devotions.find((d) => d.id === 'divine-mercy-novena')?.progressLabel).toBe(
					'Day 1 of 9'
				);
				expect(dmEnd.devotions.find((d) => d.id === 'divine-mercy-novena')?.progressLabel).toBe(
					'Day 9 of 9'
				);
				// Divine Mercy Sunday is the Feast Day after the 9-day novena
				expect(
					getLiturgicalDay(b.divineMercySunday).devotions.find(
						(d) => d.id === 'divine-mercy-novena'
					)
				).toBeUndefined();

				const pEnd = getLiturgicalDay(addDays(b.pentecost, -1));
				expect(pEnd.devotions.find((d) => d.id === 'pentecost-novena')?.progressLabel).toBe(
					'Day 9 of 9'
				);
			}
			// Day after Ascension in 2026 (Ascension = 2026-05-14)
			const pStart2026 = getLiturgicalDay('2026-05-15');
			expect(pStart2026.devotions.find((d) => d.id === 'pentecost-novena')?.progressLabel).toBe(
				'Day 1 of 9'
			);
		});

		it('detects First Friday, First Saturday, Monthly Dedications, and Holy Days of Obligation', () => {
			// 2026-06-05 is First Friday; 2026-06-06 is First Saturday
			const fri = getLiturgicalDay('2026-06-05');
			expect(fri.observances.isFirstFriday).toBe(true);
			expect(fri.observances.isFirstSaturday).toBe(false);
			expect(fri.monthlyDedication.month).toBe(6);
			expect(fri.monthlyDedication.title_en).toBe('Sacred Heart of Jesus');

			const sat = getLiturgicalDay('2026-06-06');
			expect(sat.observances.isFirstFriday).toBe(false);
			expect(sat.observances.isFirstSaturday).toBe(true);

			// Second Friday (2026-06-12) is not First Friday
			expect(getLiturgicalDay('2026-06-12').observances.isFirstFriday).toBe(false);

			// Christmas Day is non-transferable HDO
			const xmas = getLiturgicalDay('2026-12-25');
			expect(xmas.observances.isHolyDayOfObligation).toBe(true);
			expect(xmas.observances.isRegionalTransferable).toBe(false);
		});

		it('computes Christmas and Easter Octave boundaries (days 1..8) across 2025–2028', () => {
			for (const year of [2025, 2026, 2027, 2028]) {
				const b = getSeasonBoundaries(year);
				expect(getLiturgicalDay(`${year}-12-24`).observances.octaveDay).toBeUndefined();
				expect(getLiturgicalDay(`${year}-12-25`).observances.octaveDay).toBe(1);
				expect(getLiturgicalDay(`${year}-12-31`).observances.octaveDay).toBe(7);
				expect(getLiturgicalDay(`${year}-01-01`).observances.octaveDay).toBe(8);
				expect(getLiturgicalDay(`${year}-01-02`).observances.octaveDay).toBeUndefined();

				expect(getLiturgicalDay(b.holySaturday).observances.octaveDay).toBeUndefined();
				expect(getLiturgicalDay(b.easterSunday).observances.octaveDay).toBe(1);
				expect(getLiturgicalDay(b.divineMercySunday).observances.octaveDay).toBe(8);
			}
		});
	});
});
