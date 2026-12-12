import type { LiturgicalColor, SeasonId, SeasonMeta } from '../types';

export const VESTMENT_COLOR_HEX: Record<LiturgicalColor, string> = {
	purple: '#5B2C6F',
	green: '#1E6B52',
	red: '#9E2A2B',
	white: '#D4AF37',
	rose: '#C26D8A'
};

export const SEASONS: Record<SeasonId, SeasonMeta> = {
	advent: {
		id: 'advent',
		name_en: 'Advent',
		name_bn: 'আগমনকাল',
		color: 'purple',
		hex: VESTMENT_COLOR_HEX.purple,
		theme_en: 'Watchful preparation for the Nativity of Christ and His Second Coming.',
		theme_bn: 'খ্রিস্টের জন্মোৎসব ও তাঁর দ্বিতীয় আগমনের জন্য জাগ্রত প্রস্তুতি।',
		study_slug: 'advent'
	},
	christmas: {
		id: 'christmas',
		name_en: 'Christmas',
		name_bn: 'বড়দিন',
		color: 'white',
		hex: VESTMENT_COLOR_HEX.white,
		theme_en: 'Joyful celebration of the Incarnation of the Word made flesh.',
		theme_bn: 'বাণীর দেহধারণ ও মুক্তিদাতা যিশুর জন্মের আনন্দময় উদযাপন।',
		study_slug: 'christmas'
	},
	ordinary_1: {
		id: 'ordinary_1',
		name_en: 'Ordinary Time (Part I)',
		name_bn: 'সাধারণ কাল (প্রথম পর্ব)',
		color: 'green',
		hex: VESTMENT_COLOR_HEX.green,
		theme_en: 'Daily discipleship and growth in the public ministry of Jesus.',
		theme_bn: 'যিশুর প্রকাশ্য শিক্ষায় প্রতিদিনের শিষ্যত্ব ও আধ্যাত্মিক বৃদ্ধি।',
		study_slug: 'ordinary-1'
	},
	lent: {
		id: 'lent',
		name_en: 'Lent',
		name_bn: 'প্রায়শ্চিত্তকাল',
		color: 'purple',
		hex: VESTMENT_COLOR_HEX.purple,
		theme_en: 'Forty days of prayer, fasting, and almsgiving leading to Easter.',
		theme_bn: 'প্রার্থনা, উপবাস ও দানের মাধ্যমে পুনরুত্থানের পথে চল্লিশ দিনের তপস্যা।',
		study_slug: 'lent'
	},
	triduum: {
		id: 'triduum',
		name_en: 'Paschal Triduum',
		name_bn: 'পবিত্র ত্রয়ী দিন',
		color: 'red',
		hex: VESTMENT_COLOR_HEX.red,
		theme_en: 'The summit of the liturgical year: Passion, Death, and Resurrection.',
		theme_bn: 'লিটার্জিক্যাল বছরের চূড়া: প্রভুর দুঃখভোগ, মৃত্যু ও পুনরুত্থান।',
		study_slug: 'triduum'
	},
	easter: {
		id: 'easter',
		name_en: 'Easter',
		name_bn: 'পুনরুত্থান কাল',
		color: 'white',
		hex: VESTMENT_COLOR_HEX.white,
		theme_en: 'Fifty days of rejoicing in the Risen Lord through Pentecost.',
		theme_bn: 'পুনরুত্থিত প্রভুর আনন্দে পেন্তেকস্ত পর্যন্ত পঞ্চাশ দিনের উৎসব।',
		study_slug: 'easter'
	},
	ordinary_2: {
		id: 'ordinary_2',
		name_en: 'Ordinary Time (Part II)',
		name_bn: 'সাধারণ কাল (দ্বিতীয় পর্ব)',
		color: 'green',
		hex: VESTMENT_COLOR_HEX.green,
		theme_en: 'Walking in the Spirit from Pentecost to Christ the King.',
		theme_bn: 'পেন্তেকস্ত থেকে খ্রিস্ট রাজার মহাপর্ব পর্যন্ত পবিত্র আত্মার পথে যাত্রা।',
		study_slug: 'ordinary-2'
	}
};

export const SEASON_ORDER: SeasonId[] = [
	'advent',
	'christmas',
	'ordinary_1',
	'lent',
	'triduum',
	'easter',
	'ordinary_2'
];
