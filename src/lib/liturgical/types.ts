export type SeasonId =
	| 'advent'
	| 'christmas'
	| 'ordinary_1'
	| 'lent'
	| 'triduum'
	| 'easter'
	| 'ordinary_2';

export type LiturgicalColor = 'purple' | 'white' | 'green' | 'red' | 'rose';

export type LiturgicalRank =
	| 'triduum'
	| 'solemnity'
	| 'privileged_sunday'
	| 'feast'
	| 'ordinary_sunday'
	| 'obligatory_memorial'
	| 'optional_memorial'
	| 'ferial';

export type SundayCycle = 'A' | 'B' | 'C';
export type WeekdayCycle = 'I' | 'II';

export type RosaryMysteryType = 'joyful' | 'sorrowful' | 'glorious' | 'luminous';

export interface RosaryMystery {
	type: RosaryMysteryType;
	name_en: string;
	name_bn: string;
}

export interface ReadingRef {
	first: string;
	psalm: string;
	second?: string;
	gospel: string;
}

export interface SeasonMeta {
	id: SeasonId;
	name_en: string;
	name_bn: string;
	color: LiturgicalColor;
	hex: string;
	theme_en: string;
	theme_bn: string;
	study_slug: string;
}

export interface FixedEvent {
	/** MM-DD key, e.g. '03-19' */
	dateKey: string;
	rank: Exclude<LiturgicalRank, 'triduum' | 'privileged_sunday' | 'ordinary_sunday' | 'ferial'>;
	color: LiturgicalColor;
	title_en: string;
	title_bn: string;
	one_liner_en: string;
	one_liner_bn: string;
	prayer_slug?: string;
	/** Optional lectionary key override for this fixed celebration */
	lectionary_key?: string;
}

export interface CelebrationCandidate {
	id: string;
	rank: LiturgicalRank;
	color: LiturgicalColor;
	title_en: string;
	title_bn: string;
	one_liner_en?: string;
	one_liner_bn?: string;
	prayer_slug?: string;
	lectionary_key?: string;
	/** True for Ash Wednesday, Holy Week weekdays, Octaves, Dec 17-24 */
	isPrivilegedFerial?: boolean;
	source: 'temporal' | 'sanctoral';
}

export interface LiturgicalDay {
	/** ISO YYYY-MM-DD */
	date: string;
	year: number;
	month: number;
	day: number;
	/** 0 = Sunday .. 6 = Saturday */
	dayOfWeek: number;
	liturgicalYear: number;
	season: SeasonId;
	/** Week number within the season (e.g. 1-4 Advent, 1-34 Ordinary Time, 0 for Ash Wed-Sat) */
	seasonWeek: number;
	sundayCycle: SundayCycle;
	weekdayCycle: WeekdayCycle;
	rosary: RosaryMystery;
	/** Winning primary celebration */
	celebration: CelebrationCandidate;
	/** Superseded celebrations (e.g. displaced memorials) */
	displaced: CelebrationCandidate[];
	/** Canonical key for lectionary lookup (e.g. 'ADVENT_1_SUN_A', 'ORD_12_WED_II') */
	lectionaryKey: string;
	/** Resolved readings if provided by a lectionary map */
	readings?: ReadingRef;
}

export interface SeasonBoundaries {
	year: number;
	/** Jan 1 of year */
	jan1: string;
	/** Epiphany (Jan 6 universal, or Sunday Jan 2-8 if epiphanyOnSunday) */
	epiphany: string;
	/** Baptism of the Lord */
	baptismOfTheLord: string;
	/** Start of Ordinary Time I (day after Baptism of the Lord) */
	ordinary1Start: string;
	/** Ash Wednesday (Easter - 46) */
	ashWednesday: string;
	/** 1st Sunday of Lent (Easter - 42) */
	lent1: string;
	/** Palm Sunday (Easter - 7) */
	palmSunday: string;
	/** Holy Thursday (Easter - 3) */
	holyThursday: string;
	/** Good Friday (Easter - 2) */
	goodFriday: string;
	/** Holy Saturday (Easter - 1) */
	holySaturday: string;
	/** Easter Sunday */
	easterSunday: string;
	/** Divine Mercy Sunday / 2nd Sunday of Easter (Easter + 7) */
	divineMercySunday: string;
	/** Ascension (Easter + 39) */
	ascension: string;
	/** Pentecost Sunday (Easter + 49) */
	pentecost: string;
	/** Start of Ordinary Time II (Easter + 50) */
	ordinary2Start: string;
	/** Trinity Sunday (Easter + 56) */
	trinitySunday: string;
	/** Corpus Christi (Easter + 60) */
	corpusChristi: string;
	/** Sacred Heart of Jesus (Easter + 68) */
	sacredHeart: string;
	/** Christ the King (Advent 1 - 7) */
	christTheKing: string;
	/** 1st Sunday of Advent of calendar year Y (Sunday on or after Nov 27) */
	advent1: string;
	/** Christmas Day (Dec 25 of calendar year Y) */
	christmas: string;
	/** Holy Family (Sunday within Octave of Christmas, or Dec 30 if Dec 25 is Sunday) */
	holyFamily: string;
}

export interface EngineOptions {
	/**
	 * When true, Epiphany is transferred to the Sunday between Jan 2 and Jan 8,
	 * and Baptism of the Lord moves to Monday if Epiphany falls on Jan 7 or Jan 8.
	 * Defaults to false (Universal General Roman Calendar: Epiphany = Jan 6).
	 */
	epiphanyOnSunday?: boolean;
	/**
	 * Optional fixed-event lookup dictionary keyed by 'MM-DD'.
	 */
	fixedEvents?: Record<string, FixedEvent | FixedEvent[]>;
	/**
	 * Optional lectionary citation lookup dictionary keyed by lectionaryKey.
	 */
	lectionary?: Record<string, ReadingRef>;
}
