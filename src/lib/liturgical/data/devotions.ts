import type { DailyDevotion, MonthlyDedication } from '../types';

export const MONTHLY_DEDICATIONS: Record<number, MonthlyDedication> = {
	1: { month: 1, title_en: 'Holy Name of Jesus', title_bn: 'যিশুর পবিত্র নাম' },
	2: { month: 2, title_en: 'Holy Family', title_bn: 'পবিত্র পরিবার' },
	3: { month: 3, title_en: 'St. Joseph', title_bn: 'সাধু যোসেফ' },
	4: {
		month: 4,
		title_en: 'Blessed Sacrament (Eucharist)',
		title_bn: 'পরম পবিত্র খ্রিস্টপ্রসাদ'
	},
	5: { month: 5, title_en: 'Blessed Virgin Mary', title_bn: 'পবিত্রা কুমারী মারিয়া' },
	6: { month: 6, title_en: 'Sacred Heart of Jesus', title_bn: 'যিশুর পবিত্র হৃদয়' },
	7: { month: 7, title_en: 'Precious Blood of Jesus', title_bn: 'যিশুর বহুমূল্য রক্ত' },
	8: {
		month: 8,
		title_en: 'Immaculate Heart of Mary',
		title_bn: 'মা মারিয়ার নির্মল হৃদয়'
	},
	9: { month: 9, title_en: 'Our Lady of Sorrows', title_bn: 'শোকাতুর মা মারিয়া' },
	10: { month: 10, title_en: 'Holy Rosary', title_bn: 'পবিত্র জপমালা' },
	11: {
		month: 11,
		title_en: 'Holy Souls in Purgatory',
		title_bn: 'শোধনাগারের পবিত্র আত্মাগণ'
	},
	12: {
		month: 12,
		title_en: 'Immaculate Conception & Advent',
		title_bn: 'নিষ্কলঙ্ক গর্ভধারণ ও আগমনকাল'
	}
};

export interface AdventWreathTheme {
	week: 1 | 2 | 3 | 4;
	title_en: string;
	title_bn: string;
	note_en: string;
	note_bn: string;
	candleColor: 'purple' | 'rose';
}

export const ADVENT_WREATH_THEMES: Record<1 | 2 | 3 | 4, AdventWreathTheme> = {
	1: {
		week: 1,
		title_en: 'Advent Wreath — Hope',
		title_bn: 'আগমন-মালা — আশা',
		note_en: 'First purple candle (Prophet’s Candle): watchful hope in the coming of Christ.',
		note_bn: 'প্রথম বেগুনি মোমবাতি: খ্রিস্টের আগমনের প্রত্যাশায় জাগ্রত আশা।',
		candleColor: 'purple'
	},
	2: {
		week: 2,
		title_en: 'Advent Wreath — Peace',
		title_bn: 'আগমন-মালা — শান্তি',
		note_en: 'Second purple candle (Bethlehem Candle): prepare the way of the Prince of Peace.',
		note_bn: 'দ্বিতীয় বেগুনি মোমবাতি: শান্তির রাজার পথ প্রস্তুত করা।',
		candleColor: 'purple'
	},
	3: {
		week: 3,
		title_en: 'Advent Wreath — Joy (Gaudete)',
		title_bn: 'আগমন-মালা — আনন্দ (গাউদেতে)',
		note_en: 'Rose candle (Shepherd’s Candle): rejoice, for the Lord is near.',
		note_bn: 'গোলাপি মোমবাতি: আনন্দ করো, কারণ প্রভু নিকটেই আছেন।',
		candleColor: 'rose'
	},
	4: {
		week: 4,
		title_en: 'Advent Wreath — Love',
		title_bn: 'আগমন-মালা — ভালোবাসা',
		note_en: 'Fourth purple candle (Angel’s Candle): God’s love made flesh among us.',
		note_bn: 'চতুর্থ বেগুনি মোমবাতি: আমাদের মাঝে ঈশ্বরের ভালোবাসার প্রকাশ।',
		candleColor: 'purple'
	}
};

export interface OAntiphonEntry extends DailyDevotion {
	/** MM-DD key: '12-17' .. '12-23' */
	dateKey: string;
	latinTitle: string;
}

export const O_ANTIPHONS: Record<string, OAntiphonEntry> = {
	'12-17': {
		id: 'o-antiphon-12-17',
		dateKey: '12-17',
		latinTitle: 'O Sapientia',
		title_en: 'O Antiphon: O Wisdom (O Sapientia)',
		title_bn: '‘ও’ প্রতিগীত: হে প্রজ্ঞা (ও সাপিয়েন্তিয়া)',
		note_en: 'O Wisdom of our God Most High, come to teach us the way of prudence.',
		note_bn: 'হে পরাৎপর ঈশ্বরের প্রজ্ঞা, এসে আমাদের বিচক্ষণতার পথ শিক্ষা দাও।',
		prayer_slug: 'o-antiphons'
	},
	'12-18': {
		id: 'o-antiphon-12-18',
		dateKey: '12-18',
		latinTitle: 'O Adonai',
		title_en: 'O Antiphon: O Lord (O Adonai)',
		title_bn: '‘ও’ প্রতিগীত: হে প্রভু (ও আদোনাই)',
		note_en: 'O Sacred Lord of ancient Israel, come and redeem us with outstretched arm.',
		note_bn: 'হে ইস্রায়েলের পবিত্র প্রভু, প্রসারিত বাহুতে এসে আমাদের মুক্তি দাও।',
		prayer_slug: 'o-antiphons'
	},
	'12-19': {
		id: 'o-antiphon-12-19',
		dateKey: '12-19',
		latinTitle: 'O Radix Jesse',
		title_en: 'O Antiphon: O Root of Jesse (O Radix Jesse)',
		title_bn: '‘ও’ প্রতিগীত: হে যিশের মূল (ও রাদিক্স ইয়েসে)',
		note_en: 'O Flower of Jesse’s stem, come and deliver us without delay.',
		note_bn: 'হে যিশের বংশের অঙ্কুর, বিলম্ব না করে এসে আমাদের উদ্ধার করো।',
		prayer_slug: 'o-antiphons'
	},
	'12-20': {
		id: 'o-antiphon-12-20',
		dateKey: '12-20',
		latinTitle: 'O Clavis David',
		title_en: 'O Antiphon: O Key of David (O Clavis David)',
		title_bn: '‘ও’ প্রতিগীত: হে দাউদের চাবি (ও ক্লাভিস দাভিদ)',
		note_en: 'O Key of David, come and free the captives held in darkness.',
		note_bn: 'হে দাউদের চাবি, এসে অন্ধকারে বন্দীদের মুক্ত করো।',
		prayer_slug: 'o-antiphons'
	},
	'12-21': {
		id: 'o-antiphon-12-21',
		dateKey: '12-21',
		latinTitle: 'O Oriens',
		title_en: 'O Antiphon: O Dayspring (O Oriens)',
		title_bn: '‘ও’ প্রতিগীত: হে অরুণোদয় (ও ওরিয়েন্স)',
		note_en: 'O Radiant Dawn, come and shine on those who dwell in darkness.',
		note_bn: 'হে উজ্জ্বল প্রাতঃসূর্য, এসে অন্ধকারবাসীদের ওপর আলো বিকিরণ করো।',
		prayer_slug: 'o-antiphons'
	},
	'12-22': {
		id: 'o-antiphon-12-22',
		dateKey: '12-22',
		latinTitle: 'O Rex Gentium',
		title_en: 'O Antiphon: O King of the Nations (O Rex Gentium)',
		title_bn: '‘ও’ প্রতিগীত: হে জাতিসমূহের রাজা (ও রেক্স জেন্তিউম)',
		note_en: 'O King of all the nations, come and save humankind whom You formed.',
		note_bn: 'হে সর্বজাতির রাজা, এসে তোমার সৃষ্ট মানবজাতিকে পরিত্রাণ করো।',
		prayer_slug: 'o-antiphons'
	},
	'12-23': {
		id: 'o-antiphon-12-23',
		dateKey: '12-23',
		latinTitle: 'O Emmanuel',
		title_en: 'O Antiphon: O Emmanuel (O Emmanuel)',
		title_bn: '‘ও’ প্রতিগীত: হে ইম্মানুয়েল (ও ইম্মানুয়েল)',
		note_en: 'O Emmanuel, God-with-us, come to save us, O Lord our God.',
		note_bn: 'হে ইম্মানুয়েল, আমাদের সহবর্তী ঈশ্বর, এসে আমাদের রক্ষা করো।',
		prayer_slug: 'o-antiphons'
	}
};

export interface HolyDayOfObligationMeta {
	/** Fixed MM-DD key (omit for movable solemnities) */
	dateKey?: string;
	/** True when local bishops' conferences (e.g. CBCB) may transfer or dispense */
	isRegionalTransferable: boolean;
}

/**
 * Universal General Roman Calendar Holy Days of Obligation (CIC can. 1246 §1).
 * Movable solemnities (Ascension, Corpus Christi) are tracked separately below.
 */
export const FIXED_HOLY_DAYS_OF_OBLIGATION: Record<string, HolyDayOfObligationMeta> = {
	'01-01': { dateKey: '01-01', isRegionalTransferable: true }, // Mary, Mother of God
	'01-06': { dateKey: '01-06', isRegionalTransferable: true }, // Epiphany
	'03-19': { dateKey: '03-19', isRegionalTransferable: true }, // St. Joseph
	'06-29': { dateKey: '06-29', isRegionalTransferable: true }, // Sts. Peter and Paul
	'08-15': { dateKey: '08-15', isRegionalTransferable: true }, // Assumption
	'11-01': { dateKey: '11-01', isRegionalTransferable: true }, // All Saints
	'12-08': { dateKey: '12-08', isRegionalTransferable: true }, // Immaculate Conception
	'12-25': { dateKey: '12-25', isRegionalTransferable: false } // Christmas Day
};

export const MOVABLE_HOLY_DAYS_OF_OBLIGATION = {
	ascension: { isRegionalTransferable: true },
	corpus_christi: { isRegionalTransferable: true }
} as const satisfies Record<string, HolyDayOfObligationMeta>;
