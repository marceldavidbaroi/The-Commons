import {
	ADVENT_WREATH_THEMES,
	FIXED_HOLY_DAYS_OF_OBLIGATION,
	MONTHLY_DEDICATIONS,
	MOVABLE_HOLY_DAYS_OF_OBLIGATION,
	O_ANTIPHONS
} from './data/devotions';
import type {
	CelebrationCandidate,
	DailyDevotion,
	DailyMassRules,
	DailyObservances,
	EngineOptions,
	FastingRule,
	FixedEvent,
	LiturgicalColor,
	LiturgicalDay,
	LiturgicalRank,
	PsalterWeek,
	RosaryMystery,
	SeasonBoundaries,
	SeasonId,
	SundayCycle,
	WeekdayCycle
} from './types';

const MS_PER_DAY = 86_400_000;

const DAY_CODES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

export const RANK_WEIGHT: Record<LiturgicalRank, number> = {
	triduum: 8,
	solemnity: 7,
	privileged_sunday: 6,
	feast: 5,
	ordinary_sunday: 4,
	obligatory_memorial: 3,
	optional_memorial: 2,
	ferial: 1
};

const ROSARY_BY_DOW: Record<number, RosaryMystery> = {
	0: { type: 'glorious', name_en: 'Glorious Mysteries', name_bn: 'গৌরবময় নিগূঢ়তত্ত্ব' },
	1: { type: 'joyful', name_en: 'Joyful Mysteries', name_bn: 'আনন্দময় নিগূঢ়তত্ত্ব' },
	2: { type: 'sorrowful', name_en: 'Sorrowful Mysteries', name_bn: 'শোকময় নিগূঢ়তত্ত্ব' },
	3: { type: 'glorious', name_en: 'Glorious Mysteries', name_bn: 'গৌরবময় নিগূঢ়তত্ত্ব' },
	4: { type: 'luminous', name_en: 'Luminous Mysteries', name_bn: 'জ্যোতির্ময় নিগূঢ়তত্ত্ব' },
	5: { type: 'sorrowful', name_en: 'Sorrowful Mysteries', name_bn: 'শোকময় নিগূঢ়তত্ত্ব' },
	6: { type: 'joyful', name_en: 'Joyful Mysteries', name_bn: 'আনন্দময় নিগূঢ়তত্ত্ব' }
};

// ---------------------------------------------------------------------------
// UTC-safe Date Helpers
// ---------------------------------------------------------------------------

export function isLeapYear(year: number): boolean {
	return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function pad2(n: number): string {
	return n < 10 ? `0${n}` : `${n}`;
}

export function toIsoDate(year: number, month: number, day: number): string {
	return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function parseIsoDate(iso: string): { year: number; month: number; day: number } {
	const [y, m, d] = iso.split('-').map(Number);
	return { year: y, month: m, day: d };
}

function toUtcMs(iso: string): number {
	const { year, month, day } = parseIsoDate(iso);
	return Date.UTC(year, month - 1, day);
}

function fromUtcMs(ms: number): string {
	const d = new Date(ms);
	return toIsoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function addDays(iso: string, days: number): string {
	return fromUtcMs(toUtcMs(iso) + days * MS_PER_DAY);
}

export function diffDays(aIso: string, bIso: string): number {
	return Math.round((toUtcMs(aIso) - toUtcMs(bIso)) / MS_PER_DAY);
}

/** Returns 0 = Sunday .. 6 = Saturday */
export function getDayOfWeek(iso: string): number {
	return new Date(toUtcMs(iso)).getUTCDay();
}

export function toMonthDayKey(iso: string): string {
	return iso.slice(5); // 'MM-DD'
}

// ---------------------------------------------------------------------------
// FR-1: Gregorian Computus & Season Boundaries
// ---------------------------------------------------------------------------

/**
 * Computes Easter Sunday for any Gregorian year (Y >= 1583) using the
 * Anonymous Gregorian algorithm. Returns ISO 'YYYY-MM-DD'.
 */
export function computeEasterSunday(year: number): string {
	const a = year % 19;
	const b = Math.floor(year / 100);
	const c = year % 100;
	const d = Math.floor(b / 4);
	const e = b % 4;
	const f = Math.floor((b + 8) / 25);
	const g = Math.floor((b - f + 1) / 3);
	const h = (19 * a + b - d - g + 15) % 30;
	const i = Math.floor(c / 4);
	const k = c % 4;
	const l = (32 + 2 * e + 2 * i - h - k) % 7;
	const m = Math.floor((a + 11 * h + 22 * l) / 451);
	const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
	const day = ((h + l - 7 * m + 114) % 31) + 1;
	return toIsoDate(year, month, day);
}

/**
 * Computes the First Sunday of Advent for calendar year Y
 * (Sunday on or after Nov 27).
 */
export function computeAdvent1(year: number): string {
	const nov27 = toIsoDate(year, 11, 27);
	const dow = getDayOfWeek(nov27);
	return addDays(nov27, (7 - dow) % 7);
}

/**
 * Computes all key liturgical anchor dates for calendar year Y.
 */
export function getSeasonBoundaries(year: number, options?: EngineOptions): SeasonBoundaries {
	const jan1 = toIsoDate(year, 1, 1);

	let epiphany: string;
	let baptismOfTheLord: string;

	if (options?.epiphanyOnSunday) {
		const jan2 = toIsoDate(year, 1, 2);
		const jan2Dow = getDayOfWeek(jan2);
		epiphany = addDays(jan2, (7 - jan2Dow) % 7);
		const epiphanyDay = parseIsoDate(epiphany).day;
		// Monday if Epiphany falls on Jan 7 or Jan 8; otherwise Sunday after Epiphany
		baptismOfTheLord = addDays(epiphany, epiphanyDay >= 7 ? 1 : 7);
	} else {
		epiphany = toIsoDate(year, 1, 6);
		const jan6Dow = getDayOfWeek(epiphany);
		// Universal General Roman Calendar: Sunday after Jan 6 (7 - 0 = +7 if Jan 6 is Sunday)
		baptismOfTheLord = addDays(epiphany, 7 - jan6Dow);
	}

	const ordinary1Start = addDays(baptismOfTheLord, 1);
	const easterSunday = computeEasterSunday(year);
	const advent1 = computeAdvent1(year);
	const christmas = toIsoDate(year, 12, 25);
	const christmasDow = getDayOfWeek(christmas);
	// Sunday within the Octave of Christmas (Dec 26–31), or Dec 30 if Dec 25 is Sunday
	const holyFamily = christmasDow === 0 ? toIsoDate(year, 12, 30) : addDays(christmas, 7 - christmasDow);

	return {
		year,
		jan1,
		epiphany,
		baptismOfTheLord,
		ordinary1Start,
		ashWednesday: addDays(easterSunday, -46),
		lent1: addDays(easterSunday, -42),
		palmSunday: addDays(easterSunday, -7),
		holyThursday: addDays(easterSunday, -3),
		goodFriday: addDays(easterSunday, -2),
		holySaturday: addDays(easterSunday, -1),
		easterSunday,
		divineMercySunday: addDays(easterSunday, 7),
		ascension: addDays(easterSunday, 39),
		pentecost: addDays(easterSunday, 49),
		ordinary2Start: addDays(easterSunday, 50),
		trinitySunday: addDays(easterSunday, 56),
		corpusChristi: addDays(easterSunday, 60),
		sacredHeart: addDays(easterSunday, 68),
		christTheKing: addDays(advent1, -7),
		advent1,
		christmas,
		holyFamily
	};
}

// ---------------------------------------------------------------------------
// FR-2 & FR-3: Cycles & Rosary Mapping
// ---------------------------------------------------------------------------

export function getLiturgicalYear(iso: string, boundaries?: SeasonBoundaries): number {
	const { year } = parseIsoDate(iso);
	const b = boundaries ?? getSeasonBoundaries(year);
	return iso >= b.advent1 ? year + 1 : year;
}

export function getSundayCycle(liturgicalYear: number): SundayCycle {
	const mod = ((liturgicalYear % 3) + 3) % 3;
	if (mod === 1) return 'A';
	if (mod === 2) return 'B';
	return 'C';
}

export function getWeekdayCycle(calendarYear: number): WeekdayCycle {
	return calendarYear % 2 === 1 ? 'I' : 'II';
}

export function getRosaryMystery(dayOfWeek: number, season?: SeasonId): RosaryMystery {
	const dow = ((dayOfWeek % 7) + 7) % 7;
	if (dow === 0 && season) {
		if (season === 'advent' || season === 'christmas') return ROSARY_BY_DOW[1];
		if (season === 'lent' || season === 'triduum') return ROSARY_BY_DOW[2];
	}
	return ROSARY_BY_DOW[dow];
}

// ---------------------------------------------------------------------------
// Season & Week Resolution
// ---------------------------------------------------------------------------

export function resolveSeasonAndWeek(
	iso: string,
	b: SeasonBoundaries
): { season: SeasonId; seasonWeek: number } {
	const dow = getDayOfWeek(iso);

	// 1. Christmas (tail from previous year): Jan 1 .. Baptism of the Lord
	if (iso <= b.baptismOfTheLord) {
		if (iso <= toIsoDate(b.year, 1, 1)) {
			return { season: 'christmas', seasonWeek: 1 };
		}
		return { season: 'christmas', seasonWeek: iso <= b.epiphany ? 1 : 2 };
	}

	// 2. Ordinary Time I: day after Baptism .. day before Ash Wednesday
	if (iso < b.ashWednesday) {
		const sundayOfWeek = addDays(iso, -dow);
		const sundayBeforeStart = addDays(b.ordinary1Start, -getDayOfWeek(b.ordinary1Start));
		const seasonWeek = Math.floor(diffDays(sundayOfWeek, sundayBeforeStart) / 7) + 1;
		return { season: 'ordinary_1', seasonWeek };
	}

	// 3. Lent: Ash Wednesday .. Wednesday of Holy Week (Easter - 4)
	if (iso < b.holyThursday) {
		if (iso < b.lent1) {
			return { season: 'lent', seasonWeek: 0 };
		}
		const seasonWeek = Math.floor(diffDays(iso, b.lent1) / 7) + 1;
		return { season: 'lent', seasonWeek };
	}

	// 4. Easter Triduum: Holy Thursday .. Holy Saturday
	if (iso < b.easterSunday) {
		return { season: 'triduum', seasonWeek: 1 };
	}

	// 5. Easter Season: Easter Sunday .. Pentecost Sunday
	if (iso <= b.pentecost) {
		const seasonWeek = Math.floor(diffDays(iso, b.easterSunday) / 7) + 1;
		return { season: 'easter', seasonWeek };
	}

	// 6. Ordinary Time II: Monday after Pentecost .. Saturday before Advent 1
	if (iso < b.advent1) {
		const sundayOfWeek = addDays(iso, -dow);
		const weeksBeforeChristKing = Math.floor(diffDays(b.christTheKing, sundayOfWeek) / 7);
		const seasonWeek = 34 - weeksBeforeChristKing;
		return { season: 'ordinary_2', seasonWeek };
	}

	// 7. Advent: Advent 1 .. Dec 24
	if (iso < b.christmas) {
		const seasonWeek = Math.floor(diffDays(iso, b.advent1) / 7) + 1;
		return { season: 'advent', seasonWeek };
	}

	// 8. Christmas (start of new cycle): Dec 25 .. Dec 31
	return { season: 'christmas', seasonWeek: 1 };
}

// ---------------------------------------------------------------------------
// FR-4: Precedence Resolution
// ---------------------------------------------------------------------------

function getEffectiveWeight(c: CelebrationCandidate, season: SeasonId): number {
	if (c.id === 'ash_wednesday') {
		return 7.5; // Supersedes solemnities & Sundays; below Triduum
	}
	if (season === 'lent' && c.source === 'sanctoral' && (c.rank === 'obligatory_memorial' || c.rank === 'optional_memorial')) {
		return 0.5; // Lenten ferials supersede memorials; memorials are commemorated
	}
	if (c.isPrivilegedFerial) {
		return 3.5; // Beats obligatory/optional memorials; below feasts & Sundays
	}
	return RANK_WEIGHT[c.rank];
}

export function resolvePrecedence(
	candidates: CelebrationCandidate[],
	season: SeasonId
): { celebration: CelebrationCandidate; displaced: CelebrationCandidate[] } {
	if (candidates.length === 0) {
		throw new Error('resolvePrecedence requires at least one candidate');
	}

	const sorted = [...candidates].sort((a, b) => {
		const diff = getEffectiveWeight(b, season) - getEffectiveWeight(a, season);
		if (diff !== 0) return diff;
		// On exact tie, temporal takes precedence over sanctoral
		if (a.source !== b.source) return a.source === 'temporal' ? -1 : 1;
		return 0;
	});

	const [celebration, ...rest] = sorted;
	const displaced = rest.filter((c) => c.rank !== 'ferial');
	return { celebration, displaced };
}

// ---------------------------------------------------------------------------
// Temporal Celebration & Lectionary Key Builder
// ---------------------------------------------------------------------------

function buildTemporalCelebration(
	iso: string,
	season: SeasonId,
	seasonWeek: number,
	sundayCycle: SundayCycle,
	weekdayCycle: WeekdayCycle,
	b: SeasonBoundaries
): { candidate: CelebrationCandidate; lectionaryKey: string } {
	const dow = getDayOfWeek(iso);
	const dayCode = DAY_CODES[dow];
	const isSunday = dow === 0;
	const { month, day } = parseIsoDate(iso);

	// Triduum
	if (iso === b.holyThursday) {
		return {
			candidate: {
				id: 'holy_thursday',
				rank: 'triduum',
				color: 'white',
				title_en: 'Thursday of the Lord’s Supper (Holy Thursday)',
				title_bn: 'পবিত্র বৃহস্পতিবার (প্রভুর শেষ ভোজ)',
				source: 'temporal'
			},
			lectionaryKey: 'HOLY_THURSDAY'
		};
	}
	if (iso === b.goodFriday) {
		return {
			candidate: {
				id: 'good_friday',
				rank: 'triduum',
				color: 'red',
				title_en: 'Friday of the Passion of the Lord (Good Friday)',
				title_bn: 'পুণ্য শুক্রবার (প্রভুর ক্রুশীয় মৃত্যু)',
				source: 'temporal'
			},
			lectionaryKey: 'GOOD_FRIDAY'
		};
	}
	if (iso === b.holySaturday) {
		return {
			candidate: {
				id: 'holy_saturday',
				rank: 'triduum',
				color: 'purple',
				title_en: 'Holy Saturday',
				title_bn: 'পবিত্র শনিবার',
				source: 'temporal'
			},
			lectionaryKey: 'HOLY_SATURDAY'
		};
	}

	// Ash Wednesday
	if (iso === b.ashWednesday) {
		return {
			candidate: {
				id: 'ash_wednesday',
				rank: 'ferial',
				color: 'purple',
				title_en: 'Ash Wednesday',
				title_bn: 'ভস্ম বুধবার',
				isPrivilegedFerial: true,
				source: 'temporal'
			},
			lectionaryKey: 'ASH_WEDNESDAY'
		};
	}

	// Movable Solemnities & Feasts
	if (iso === b.easterSunday) {
		return {
			candidate: {
				id: 'easter_sunday',
				rank: 'solemnity',
				color: 'white',
				title_en: 'Easter Sunday of the Resurrection of the Lord',
				title_bn: 'পুনরুত্থান রবিবার (ইস্টার)',
				source: 'temporal'
			},
			lectionaryKey: `EASTER_SUN_${sundayCycle}`
		};
	}
	if (iso === b.divineMercySunday) {
		return {
			candidate: {
				id: 'divine_mercy_sunday',
				rank: 'privileged_sunday',
				color: 'white',
				title_en: 'Second Sunday of Easter (Divine Mercy Sunday)',
				title_bn: 'পুনরুত্থান কালের দ্বিতীয় রবিবার (ঐশ্বরিক দয়া রবিবার)',
				source: 'temporal'
			},
			lectionaryKey: `EASTER_2_SUN_${sundayCycle}`
		};
	}
	if (iso === b.ascension) {
		return {
			candidate: {
				id: 'ascension',
				rank: 'solemnity',
				color: 'white',
				title_en: 'The Ascension of the Lord',
				title_bn: 'প্রভুর স্বর্গারোহণ পর্ব',
				source: 'temporal'
			},
			lectionaryKey: `ASCENSION_${sundayCycle}`
		};
	}
	if (iso === b.pentecost) {
		return {
			candidate: {
				id: 'pentecost',
				rank: 'solemnity',
				color: 'red',
				title_en: 'Pentecost Sunday',
				title_bn: 'পেন্তেকস্ত রবিবার (পবিত্র আত্মার অবতরণ)',
				source: 'temporal'
			},
			lectionaryKey: `PENTECOST_${sundayCycle}`
		};
	}
	if (iso === b.trinitySunday) {
		return {
			candidate: {
				id: 'trinity_sunday',
				rank: 'solemnity',
				color: 'white',
				title_en: 'The Most Holy Trinity',
				title_bn: 'পবিত্র ত্রিত্বের মহাপর্ব',
				source: 'temporal'
			},
			lectionaryKey: `TRINITY_SUN_${sundayCycle}`
		};
	}
	if (iso === b.corpusChristi) {
		return {
			candidate: {
				id: 'corpus_christi',
				rank: 'solemnity',
				color: 'white',
				title_en: 'The Most Holy Body and Blood of Christ (Corpus Christi)',
				title_bn: 'খ্রিস্টের পবিত্র দেহ ও রক্তের মহাপর্ব',
				source: 'temporal'
			},
			lectionaryKey: `CORPUS_CHRISTI_${sundayCycle}`
		};
	}
	if (iso === b.sacredHeart) {
		return {
			candidate: {
				id: 'sacred_heart',
				rank: 'solemnity',
				color: 'white',
				title_en: 'The Most Sacred Heart of Jesus',
				title_bn: 'যিশুর পবিত্রতম হৃদয়ের মহাপর্ব',
				source: 'temporal'
			},
			lectionaryKey: `SACRED_HEART_${sundayCycle}`
		};
	}
	if (iso === b.christTheKing) {
		return {
			candidate: {
				id: 'christ_the_king',
				rank: 'solemnity',
				color: 'white',
				title_en: 'Our Lord Jesus Christ, King of the Universe',
				title_bn: 'নিখিল বিশ্বের রাজা খ্রিস্টের মহাপর্ব',
				source: 'temporal'
			},
			lectionaryKey: `CHRIST_THE_KING_${sundayCycle}`
		};
	}
	if (iso === b.holyFamily) {
		return {
			candidate: {
				id: 'holy_family',
				rank: 'feast',
				color: 'white',
				title_en: 'The Holy Family of Jesus, Mary and Joseph',
				title_bn: 'পবিত্র পরিবার পর্ব',
				source: 'temporal'
			},
			lectionaryKey: `HOLY_FAMILY_${sundayCycle}`
		};
	}
	if (iso === b.epiphany) {
		return {
			candidate: {
				id: 'epiphany',
				rank: 'solemnity',
				color: 'white',
				title_en: 'The Epiphany of the Lord',
				title_bn: 'প্রভুর প্রকাশ পর্ব (এপিফানি)',
				source: 'temporal'
			},
			lectionaryKey: `EPIPHANY_${sundayCycle}`
		};
	}
	if (iso === b.baptismOfTheLord) {
		return {
			candidate: {
				id: 'baptism_of_the_lord',
				rank: 'feast',
				color: 'white',
				title_en: 'The Baptism of the Lord',
				title_bn: 'প্রভুর দীক্ষাস্নান পর্ব',
				source: 'temporal'
			},
			lectionaryKey: `BAPTISM_OF_LORD_${sundayCycle}`
		};
	}
	if (iso === b.palmSunday) {
		return {
			candidate: {
				id: 'palm_sunday',
				rank: 'privileged_sunday',
				color: 'red',
				title_en: 'Palm Sunday of the Passion of the Lord',
				title_bn: 'খর্জুর রবিবার (প্রভুর দুঃখভোগ)',
				source: 'temporal'
			},
			lectionaryKey: `PALM_SUN_${sundayCycle}`
		};
	}

	// Easter Octave (Mon-Sat after Easter)
	const daysSinceEaster = diffDays(iso, b.easterSunday);
	if (daysSinceEaster >= 1 && daysSinceEaster <= 6) {
		return {
			candidate: {
				id: `easter_octave_${dayCode.toLowerCase()}`,
				rank: 'solemnity',
				color: 'white',
				title_en: `${dayCode} within the Octave of Easter`,
				title_bn: 'পুনরুত্থান অষ্টকের দিন',
				source: 'temporal'
			},
			lectionaryKey: `EASTER_1_${dayCode}`
		};
	}

	// Holy Week Mon-Wed
	if (daysSinceEaster >= -6 && daysSinceEaster <= -4) {
		return {
			candidate: {
				id: `holy_week_${dayCode.toLowerCase()}`,
				rank: 'ferial',
				color: 'purple',
				title_en: `${dayCode} of Holy Week`,
				title_bn: 'পবিত্র সপ্তাহের দিন',
				isPrivilegedFerial: true,
				source: 'temporal'
			},
			lectionaryKey: `HOLY_WEEK_${dayCode}`
		};
	}

	// Sundays of each season
	if (isSunday) {
		if (season === 'advent') {
			const color: LiturgicalColor = seasonWeek === 3 ? 'rose' : 'purple';
			return {
				candidate: {
					id: `advent_${seasonWeek}_sun`,
					rank: 'privileged_sunday',
					color,
					title_en: `Sunday of Advent, Week ${seasonWeek}`,
					title_bn: `আগমনকালের ${seasonWeek}ম রবিবার`,
					source: 'temporal'
				},
				lectionaryKey: `ADVENT_${seasonWeek}_SUN_${sundayCycle}`
			};
		}
		if (season === 'lent') {
			const color: LiturgicalColor = seasonWeek === 4 ? 'rose' : 'purple';
			return {
				candidate: {
					id: `lent_${seasonWeek}_sun`,
					rank: 'privileged_sunday',
					color,
					title_en: `Sunday of Lent, Week ${seasonWeek}`,
					title_bn: `প্রায়শ্চিত্তকালের ${seasonWeek}ম রবিবার`,
					source: 'temporal'
				},
				lectionaryKey: `LENT_${seasonWeek}_SUN_${sundayCycle}`
			};
		}
		if (season === 'easter') {
			return {
				candidate: {
					id: `easter_${seasonWeek}_sun`,
					rank: 'privileged_sunday',
					color: 'white',
					title_en: `Sunday of Easter, Week ${seasonWeek}`,
					title_bn: `পুনরুত্থান কালের ${seasonWeek}ম রবিবার`,
					source: 'temporal'
				},
				lectionaryKey: `EASTER_${seasonWeek}_SUN_${sundayCycle}`
			};
		}
		if (season === 'christmas') {
			return {
				candidate: {
					id: 'christmas_2_sun',
					rank: 'ordinary_sunday',
					color: 'white',
					title_en: 'Second Sunday after the Nativity',
					title_bn: 'বড়দিনের দ্বিতীয় রবিবার',
					source: 'temporal'
				},
				lectionaryKey: `CHRISTMAS_2_SUN_${sundayCycle}`
			};
		}
		// Ordinary Time Sunday
		return {
			candidate: {
				id: `ord_${seasonWeek}_sun`,
				rank: 'ordinary_sunday',
				color: 'green',
				title_en: `Sunday in Ordinary Time, Week ${seasonWeek}`,
				title_bn: `সাধারণ কালের ${seasonWeek}ম রবিবার`,
				source: 'temporal'
			},
			lectionaryKey: `ORD_${seasonWeek}_SUN_${sundayCycle}`
		};
	}

	// Weekdays
	if (season === 'advent') {
		const isLateAdvent = month === 12 && day >= 17 && day <= 24;
		return {
			candidate: {
				id: `advent_${seasonWeek}_${dayCode.toLowerCase()}`,
				rank: 'ferial',
				color: 'purple',
				title_en: isLateAdvent
					? `December ${day} (O Antiphons)`
					: `Advent Weekday, Week ${seasonWeek}`,
				title_bn: `আগমনকালের ${seasonWeek}ম সপ্তাহ`,
				isPrivilegedFerial: isLateAdvent,
				source: 'temporal'
			},
			lectionaryKey: isLateAdvent ? `ADVENT_DEC_${day}` : `ADVENT_${seasonWeek}_${dayCode}`
		};
	}

	if (season === 'christmas') {
		const isOctave = month === 12 && day >= 26 && day <= 31;
		return {
			candidate: {
				id: `christmas_${month}_${day}`,
				rank: 'ferial',
				color: 'white',
				title_en: isOctave ? `Day within the Octave of Christmas` : `Christmas Weekday`,
				title_bn: isOctave ? 'বড়দিন অষ্টকের দিন' : 'বড়দিন কালের সাধারণ দিন',
				isPrivilegedFerial: isOctave,
				source: 'temporal'
			},
			lectionaryKey: `CHRISTMAS_${pad2(month)}_${pad2(day)}`
		};
	}

	if (season === 'lent') {
		return {
			candidate: {
				id: `lent_${seasonWeek}_${dayCode.toLowerCase()}`,
				rank: 'ferial',
				color: 'purple',
				title_en: seasonWeek === 0 ? `Day after Ash Wednesday` : `Lenten Weekday, Week ${seasonWeek}`,
				title_bn: `প্রায়শ্চিত্তকালের ${seasonWeek === 0 ? 'প্রারম্ভিক' : `${seasonWeek}ম`} সপ্তাহ`,
				source: 'temporal'
			},
			lectionaryKey: `LENT_${seasonWeek}_${dayCode}`
		};
	}

	if (season === 'easter') {
		return {
			candidate: {
				id: `easter_${seasonWeek}_${dayCode.toLowerCase()}`,
				rank: 'ferial',
				color: 'white',
				title_en: `Easter Weekday, Week ${seasonWeek}`,
				title_bn: `পুনরুত্থান কালের ${seasonWeek}ম সপ্তাহ`,
				source: 'temporal'
			},
			lectionaryKey: `EASTER_${seasonWeek}_${dayCode}`
		};
	}

	// Ordinary Time I or II
	return {
		candidate: {
			id: `ord_${seasonWeek}_${dayCode.toLowerCase()}`,
			rank: 'ferial',
			color: 'green',
			title_en: `Ordinary Time Weekday, Week ${seasonWeek}`,
			title_bn: `সাধারণ কালের ${seasonWeek}ম সপ্তাহ`,
			source: 'temporal'
		},
		lectionaryKey: `ORD_${seasonWeek}_${dayCode}_${weekdayCycle}`
	};
}

function fixedEventToCandidate(event: FixedEvent): CelebrationCandidate {
	return {
		id: `fixed_${event.dateKey}_${event.title_en.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
		rank: event.rank,
		color: event.color,
		title_en: event.title_en,
		title_bn: event.title_bn,
		one_liner_en: event.one_liner_en,
		one_liner_bn: event.one_liner_bn,
		prayer_slug: event.prayer_slug,
		lectionary_key: event.lectionary_key,
		source: 'sanctoral'
	};
}

// ---------------------------------------------------------------------------
// Daily Liturgy Rules, Observances & Devotions
// ---------------------------------------------------------------------------

/**
 * Returns the 4-week Psalter cycle (1..4) for the Liturgy of the Hours.
 * Ash Wednesday–Saturday (seasonWeek 0) uses Psalter Week IV.
 */
export function getPsalterWeek(season: SeasonId, seasonWeek: number): PsalterWeek {
	if (season === 'triduum') return 4;
	if (seasonWeek <= 0) return 4;
	return (((seasonWeek - 1) % 4) + 1) as PsalterWeek;
}

/**
 * Returns the Mass rule flags (Gloria, Creed, Gospel Acclamation, Sequence).
 */
export function getMassRules(
	isoDate: string,
	dayOfWeek: number,
	season: SeasonId,
	celebration: CelebrationCandidate,
	octaveDay?: number
): DailyMassRules {
	const isSunday = dayOfWeek === 0;
	const isGoodFridayOrHolySat =
		celebration.id === 'good_friday' || celebration.id === 'holy_saturday';
	const isEasterOctaveWeekday = celebration.id.startsWith('easter_octave_');

	let gloria = false;
	if (isGoodFridayOrHolySat) {
		gloria = false;
	} else if (
		celebration.id === 'holy_thursday' ||
		celebration.rank === 'solemnity' ||
		celebration.rank === 'feast' ||
		octaveDay !== undefined
	) {
		gloria = true;
	} else if (isSunday && season !== 'advent' && season !== 'lent') {
		gloria = true;
	}

	const creed =
		isSunday || (celebration.rank === 'solemnity' && !isEasterOctaveWeekday);

	const acclamation: DailyMassRules['acclamation'] =
		season === 'lent' || season === 'triduum' ? 'lenten' : 'alleluia';

	const dateKey = toMonthDayKey(isoDate);
	let sequence: DailyMassRules['sequence'];
	if (celebration.id === 'easter_sunday') {
		sequence = 'victimae_paschali';
	} else if (celebration.id === 'pentecost') {
		sequence = 'veni_sancte';
	} else if (celebration.id === 'corpus_christi') {
		sequence = 'lauda_sion';
	} else if (dateKey === '09-15') {
		sequence = 'stabat_mater';
	}

	return {
		gloria,
		creed,
		acclamation,
		...(sequence ? { sequence } : {})
	};
}

function getOctaveDay(isoDate: string, boundaries: SeasonBoundaries): number | undefined {
	const { month, day } = parseIsoDate(isoDate);
	if (month === 12 && day >= 25 && day <= 31) {
		return day - 24; // Dec 25 = 1 .. Dec 31 = 7
	}
	if (month === 1 && day === 1) {
		return 8; // Mary, Mother of God = Christmas Octave Day 8
	}
	const daysSinceEaster = diffDays(isoDate, boundaries.easterSunday);
	if (daysSinceEaster >= 0 && daysSinceEaster <= 7) {
		return daysSinceEaster + 1; // Easter Sunday = 1 .. Divine Mercy Sunday = 8
	}
	return undefined;
}

/**
 * Computes fasting/abstinence, Holy Day of Obligation, octave day, vigil eve,
 * and First Friday / First Saturday observances.
 */
export function getObservances(
	isoDate: string,
	dayOfWeek: number,
	day: number,
	season: SeasonId,
	celebration: CelebrationCandidate,
	boundaries: SeasonBoundaries,
	fixedEventMeta?: { isHolyDayOfObligation?: boolean; isRegionalTransferable?: boolean }
): DailyObservances {
	const dateKey = toMonthDayKey(isoDate);
	let fasting: FastingRule = 'none';
	let abstinenceDispensed: boolean | undefined;

	if (isoDate === boundaries.ashWednesday || isoDate === boundaries.goodFriday) {
		fasting = 'fast_and_abstain';
	} else if (dayOfWeek === 5 && season === 'lent') {
		if (celebration.rank === 'solemnity') {
			fasting = 'none';
			abstinenceDispensed = true;
		} else {
			fasting = 'abstain';
		}
	}

	const fixedHdo = FIXED_HOLY_DAYS_OF_OBLIGATION[dateKey];
	const movableHdo =
		celebration.id === 'ascension'
			? MOVABLE_HOLY_DAYS_OF_OBLIGATION.ascension
			: celebration.id === 'corpus_christi'
				? MOVABLE_HOLY_DAYS_OF_OBLIGATION.corpus_christi
				: undefined;

	const isHolyDayOfObligation = Boolean(
		fixedEventMeta?.isHolyDayOfObligation ?? fixedHdo ?? movableHdo
	);
	const isRegionalTransferable =
		fixedEventMeta?.isRegionalTransferable ??
		fixedHdo?.isRegionalTransferable ??
		movableHdo?.isRegionalTransferable;

	const tomorrow = addDays(isoDate, 1);
	const tomorrowKey = toMonthDayKey(tomorrow);
	const isVigilEve =
		dayOfWeek === 6 ||
		Boolean(FIXED_HOLY_DAYS_OF_OBLIGATION[tomorrowKey]) ||
		tomorrow === boundaries.easterSunday ||
		tomorrow === boundaries.pentecost ||
		tomorrow === boundaries.ascension ||
		tomorrow === boundaries.corpusChristi;

	const octaveDay = getOctaveDay(isoDate, boundaries);
	const isFirstFriday = dayOfWeek === 5 && day <= 7;
	const isFirstSaturday = dayOfWeek === 6 && day <= 7;

	return {
		fasting,
		...(abstinenceDispensed ? { abstinenceDispensed } : {}),
		isHolyDayOfObligation,
		...(isRegionalTransferable !== undefined ? { isRegionalTransferable } : {}),
		...(isVigilEve ? { isVigilEve } : {}),
		...(octaveDay !== undefined ? { octaveDay } : {}),
		isFirstFriday,
		isFirstSaturday
	};
}

/**
 * Resolves seasonal and recurring daily devotions (Advent Wreath, O Antiphons,
 * Epiphany House Blessing, Lenten Friday Stations, Divine Mercy & Pentecost
 * Novenas, First Friday & First Saturday).
 */
export function getDailyDevotions(
	isoDate: string,
	dayOfWeek: number,
	season: SeasonId,
	seasonWeek: number,
	celebration: CelebrationCandidate,
	observances: DailyObservances,
	boundaries: SeasonBoundaries
): DailyDevotion[] {
	const devotions: DailyDevotion[] = [];
	const dateKey = toMonthDayKey(isoDate);

	// Advent Wreath (Weeks 1–4)
	if (season === 'advent' && seasonWeek >= 1 && seasonWeek <= 4) {
		const theme = ADVENT_WREATH_THEMES[seasonWeek as 1 | 2 | 3 | 4];
		devotions.push({
			id: `advent-wreath-w${seasonWeek}`,
			title_en: theme.title_en,
			title_bn: theme.title_bn,
			note_en: theme.note_en,
			note_bn: theme.note_bn
		});
	}

	// O Antiphons (Dec 17–23)
	const oAntiphon = O_ANTIPHONS[dateKey];
	if (oAntiphon) {
		devotions.push({
			id: oAntiphon.id,
			title_en: oAntiphon.title_en,
			title_bn: oAntiphon.title_bn,
			note_en: oAntiphon.note_en,
			note_bn: oAntiphon.note_bn,
			prayer_slug: oAntiphon.prayer_slug
		});
	}

	// Epiphany House Blessing (Jan 6 or transferred Epiphany)
	if (dateKey === '01-06' || celebration.id === 'epiphany') {
		const year = parseIsoDate(isoDate).year;
		const c = String(year).slice(0, 2);
		const d = String(year).slice(2);
		devotions.push({
			id: 'epiphany-house-blessing',
			title_en: `Epiphany House Blessing (${c}+C+M+B+${d})`,
			title_bn: `প্রকাশ-পর্বের গৃহ আশীর্বাদ (${c}+C+M+B+${d})`,
			note_en: 'Christus Mansionem Benedicat — May Christ bless this house.',
			note_bn: 'খ্রিস্ট এই গৃহকে আশীর্বাদ করুন।'
		});
	}

	// Lenten Friday Stations of the Cross
	if (season === 'lent' && dayOfWeek === 5) {
		devotions.push({
			id: 'stations-of-the-cross',
			title_en: 'Stations of the Cross',
			title_bn: 'ক্রুশের পথ (১৪টি স্থান)',
			note_en: 'Traditional Friday Lenten devotion meditating on the Passion.',
			note_bn: 'প্রায়শ্চিত্তকালের প্রতি শুক্রবার প্রভুর দুঃখভোগ ধ্যানের ভক্তি।',
			prayer_slug: 'stations-of-the-cross'
		});
	}

	// Divine Mercy Novena (Good Friday .. Divine Mercy Sunday, Day 1..9)
	const dmDay = diffDays(isoDate, boundaries.goodFriday) + 1;
	if (dmDay >= 1 && dmDay <= 9) {
		devotions.push({
			id: 'divine-mercy-novena',
			title_en: 'Divine Mercy Novena',
			title_bn: 'দিব্য করুণার নবদিন প্রার্থনা',
			progressLabel: `Day ${dmDay} of 9`,
			prayer_slug: 'divine-mercy-chaplet'
		});
	}

	// Pentecost Novena (Ascension + 1 .. Pentecost, Day 1..9)
	const pentecostNovenaDay = diffDays(isoDate, boundaries.ascension);
	if (pentecostNovenaDay >= 1 && pentecostNovenaDay <= 9) {
		devotions.push({
			id: 'pentecost-novena',
			title_en: 'Pentecost Novena',
			title_bn: 'পেন্তেকস্তের নবদিন প্রার্থনা',
			progressLabel: `Day ${pentecostNovenaDay} of 9`,
			prayer_slug: 'come-holy-spirit'
		});
	}

	// First Friday (Sacred Heart) & First Saturday (Immaculate Heart)
	if (observances.isFirstFriday) {
		devotions.push({
			id: 'first-friday',
			title_en: 'First Friday — Sacred Heart',
			title_bn: 'প্রথম শুক্রবার — যিশুর পবিত্র হৃদয়'
		});
	}
	if (observances.isFirstSaturday) {
		devotions.push({
			id: 'first-saturday',
			title_en: 'First Saturday — Immaculate Heart',
			title_bn: 'প্রথম শনিবার — মা মারিয়ার নির্মল হৃদয়'
		});
	}

	return devotions;
}

// ---------------------------------------------------------------------------
// Public Day & Month Computation
// ---------------------------------------------------------------------------

/**
 * Computes the complete LiturgicalDay for any ISO 'YYYY-MM-DD' date.
 */
export function getLiturgicalDay(isoDate: string, options?: EngineOptions): LiturgicalDay {
	const { year, month, day } = parseIsoDate(isoDate);
	const dayOfWeek = getDayOfWeek(isoDate);
	const boundaries = getSeasonBoundaries(year, options);
	const liturgicalYear = getLiturgicalYear(isoDate, boundaries);
	const sundayCycle = getSundayCycle(liturgicalYear);
	const weekdayCycle = getWeekdayCycle(year);
	const { season, seasonWeek } = resolveSeasonAndWeek(isoDate, boundaries);
	const rosary = getRosaryMystery(dayOfWeek, season);
	const { candidate: temporalCandidate, lectionaryKey: temporalKey } = buildTemporalCelebration(
		isoDate,
		season,
		seasonWeek,
		sundayCycle,
		weekdayCycle,
		boundaries
	);

	const candidates: CelebrationCandidate[] = [temporalCandidate];

	const dateKey = toMonthDayKey(isoDate);
	const fixedEntry = options?.fixedEvents?.[dateKey];
	let fixedEventMeta:
		| { isHolyDayOfObligation?: boolean; isRegionalTransferable?: boolean }
		| undefined;
	if (fixedEntry) {
		const list = Array.isArray(fixedEntry) ? fixedEntry : [fixedEntry];
		for (const ev of list) {
			candidates.push(fixedEventToCandidate(ev));
			if (ev.isHolyDayOfObligation !== undefined && !fixedEventMeta) {
				fixedEventMeta = {
					isHolyDayOfObligation: ev.isHolyDayOfObligation,
					isRegionalTransferable: ev.isRegionalTransferable
				};
			}
		}
	}

	const { celebration, displaced } = resolvePrecedence(candidates, season);
	const lectionaryKey = celebration.lectionary_key ?? temporalKey;
	const readings = options?.lectionary?.[lectionaryKey];
	const psalterWeek = getPsalterWeek(season, seasonWeek);
	const observances = getObservances(
		isoDate,
		dayOfWeek,
		day,
		season,
		celebration,
		boundaries,
		fixedEventMeta
	);
	const massRules = getMassRules(isoDate, dayOfWeek, season, celebration, observances.octaveDay);
	const monthlyDedication = MONTHLY_DEDICATIONS[month];
	const devotions = getDailyDevotions(
		isoDate,
		dayOfWeek,
		season,
		seasonWeek,
		celebration,
		observances,
		boundaries
	);

	return {
		date: isoDate,
		year,
		month,
		day,
		dayOfWeek,
		liturgicalYear,
		season,
		seasonWeek,
		sundayCycle,
		weekdayCycle,
		rosary,
		celebration,
		displaced,
		lectionaryKey,
		readings,
		psalterWeek,
		massRules,
		observances,
		monthlyDedication,
		devotions
	};
}

/**
 * Computes all LiturgicalDay entries for a given calendar month (month is 1..12).
 */
export function getLiturgicalMonth(
	year: number,
	month: number,
	options?: EngineOptions
): LiturgicalDay[] {
	const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
	const result: LiturgicalDay[] = [];
	for (let d = 1; d <= daysInMonth; d++) {
		result.push(getLiturgicalDay(toIsoDate(year, month, d), options));
	}
	return result;
}
