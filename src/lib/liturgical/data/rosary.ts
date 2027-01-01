import type { RosaryMysteryType } from '../types';

export interface RosaryDecade {
	number: number;
	title_en: string;
	title_bn: string;
	scripture_bn: string;
}

export interface RosaryMysterySet {
	type: RosaryMysteryType;
	label_en: string;
	name_en: string;
	name_bn: string;
	days_en: string;
	days_bn: string;
	decades: RosaryDecade[];
}

export const ROSARY_MYSTERY_ORDER: readonly RosaryMysteryType[] = [
	'joyful',
	'sorrowful',
	'glorious',
	'luminous'
];

export const ROSARY_MYSTERIES: Record<RosaryMysteryType, RosaryMysterySet> = {
	joyful: {
		type: 'joyful',
		label_en: 'Joyful',
		name_en: 'Joyful Mysteries',
		name_bn: 'আনন্দময় নিগূঢ়তত্ত্ব',
		days_en: 'Mon & Sat · Sundays of Advent & Christmas',
		days_bn: 'সোম ও শনিবার; আগমনকাল ও বড়দিনের রবিবার',
		decades: [
			{
				number: 1,
				title_en: 'The Annunciation',
				title_bn: 'স্বর্গদূতের মঙ্গলসংবাদ',
				scripture_bn: 'লূক ১:২৬–৩৮'
			},
			{
				number: 2,
				title_en: 'The Visitation',
				title_bn: 'এলিজাবেথের গৃহে মারীয়ার গমন',
				scripture_bn: 'লূক ১:৩৯–৫৬'
			},
			{
				number: 3,
				title_en: 'The Nativity',
				title_bn: 'বেথলেহেমে যিশুর জন্ম',
				scripture_bn: 'লূক ২:১–২০'
			},
			{
				number: 4,
				title_en: 'The Presentation',
				title_bn: 'মন্দিরে শিশু যিশুর উৎসর্গীকরণ',
				scripture_bn: 'লূক ২:২২–৩৮'
			},
			{
				number: 5,
				title_en: 'The Finding in the Temple',
				title_bn: 'মন্দিরে বালক যিশুকে প্রাপ্তি',
				scripture_bn: 'লূক ২:৪১–৫২'
			}
		]
	},
	sorrowful: {
		type: 'sorrowful',
		label_en: 'Sorrowful',
		name_en: 'Sorrowful Mysteries',
		name_bn: 'শোকময় নিগূঢ়তত্ত্ব',
		days_en: 'Tue & Fri · Sundays of Lent',
		days_bn: 'মঙ্গল ও শুক্রবার; প্রায়শ্চিত্তকালের রবিবার',
		decades: [
			{
				number: 1,
				title_en: 'The Agony in the Garden',
				title_bn: 'গেৎসিমানী বাগানে যিশুর মর্মবেদনা',
				scripture_bn: 'মথি ২৬:৩৬–৪৬'
			},
			{
				number: 2,
				title_en: 'The Scourging at the Pillar',
				title_bn: 'স্তম্ভে বেঁধে যিশুকে কশাঘাত',
				scripture_bn: 'মথি ২৭:২৬'
			},
			{
				number: 3,
				title_en: 'The Crowning with Thorns',
				title_bn: 'যিশুর মস্তকে কণ্টকমুকুট ধারণ',
				scripture_bn: 'মথি ২৭:২৭–৩১'
			},
			{
				number: 4,
				title_en: 'The Carrying of the Cross',
				title_bn: 'কালভারী পথে যিশুর ক্রুশ বহন',
				scripture_bn: 'যোহন ১৯:১৭'
			},
			{
				number: 5,
				title_en: 'The Crucifixion and Death',
				title_bn: 'ক্রুশে যিশুর বলিদান ও মৃত্যু',
				scripture_bn: 'লূক ২৩:৩৩–৪৬'
			}
		]
	},
	glorious: {
		type: 'glorious',
		label_en: 'Glorious',
		name_en: 'Glorious Mysteries',
		name_bn: 'গৌরবময় নিগূঢ়তত্ত্ব',
		days_en: 'Wed & Sun · Ordinary Time & Easter',
		days_bn: 'বুধ ও রবিবার (সাধারণ কাল ও পুণ্যকাল)',
		decades: [
			{
				number: 1,
				title_en: 'The Resurrection',
				title_bn: 'যিশুর গৌরবময় পুনরুত্থান',
				scripture_bn: 'মথি ২৮:১–১০'
			},
			{
				number: 2,
				title_en: 'The Ascension',
				title_bn: 'যিশুর স্বর্গারোহণ',
				scripture_bn: 'প্রেরিত ১:৬–১১'
			},
			{
				number: 3,
				title_en: 'The Descent of the Holy Spirit',
				title_bn: 'পবিত্র আত্মার অবরোহণ',
				scripture_bn: 'প্রেরিত ২:১–১৩'
			},
			{
				number: 4,
				title_en: 'The Assumption of Mary',
				title_bn: 'কুমারী মারীয়ার সশরীরে স্বর্গগ্রহণ',
				scripture_bn: ''
			},
			{
				number: 5,
				title_en: 'The Coronation of Mary',
				title_bn: 'স্বর্গ-মর্ত্যের রানিরূপে মারীয়ার মুকুট ধারণ',
				scripture_bn: 'প্রকাশিত বাক্য ১২:১'
			}
		]
	},
	luminous: {
		type: 'luminous',
		label_en: 'Luminous',
		name_en: 'Luminous Mysteries',
		name_bn: 'জ্যোতির্ময় নিগূঢ়তত্ত্ব',
		days_en: 'Thursday',
		days_bn: 'বৃহস্পতিবার',
		decades: [
			{
				number: 1,
				title_en: 'The Baptism in the Jordan',
				title_bn: 'জর্দান নদীতে যিশুর দীক্ষাস্নান',
				scripture_bn: 'মথি ৩:১৩–১৭'
			},
			{
				number: 2,
				title_en: 'The Wedding at Cana',
				title_bn: 'কানা নগরের বিবাহে আত্মপ্রকাশ',
				scripture_bn: 'যোহন ২:১–১১'
			},
			{
				number: 3,
				title_en: 'Proclamation of the Kingdom',
				title_bn: 'ঈশ্বরের রাজ্য প্রচার ও মন পরিবর্তনের আহ্বান',
				scripture_bn: 'মার্ক ১:১৪–১৫'
			},
			{
				number: 4,
				title_en: 'The Transfiguration',
				title_bn: 'থাবোর পর্বতে যিশুর রূপান্তর',
				scripture_bn: 'লূক ৯:২৮–৩৬'
			},
			{
				number: 5,
				title_en: 'Institution of the Eucharist',
				title_bn: 'পবিত্র খ্রিস্টপ্রসাদ / মহাভোজ প্রবর্তন',
				scripture_bn: 'মথি ২৬:২৬–২৮'
			}
		]
	}
};

export const ROSARY_PRAYER_SLUGS: readonly string[] = [
	'apostles-creed',
	'our-father',
	'hail-mary',
	'glory-be',
	'fatima-prayer',
	'salve-regina',
	'litany-of-loreto',
	'st-michael'
];

export type RosarySectionId = 'opening' | 'decades' | 'closing';

export interface RosaryFlowPrayer {
	id: string;
	label_en: string;
	label_bn: string;
	slug?: string;
	repeat?: number;
	note_en?: string;
	note_bn?: string;
	inline_en?: string;
	inline_bn?: string;
	optional?: boolean;
}

export interface RosaryFlowStep {
	id: string;
	section: RosarySectionId;
	order: number;
	title_en: string;
	title_bn: string;
	subtitle_en?: string;
	subtitle_bn?: string;
	decadeNumber?: number;
	prayers: RosaryFlowPrayer[];
}

const SIGN_OF_THE_CROSS: Omit<RosaryFlowPrayer, 'id'> = {
	label_en: 'Sign of the Cross',
	label_bn: 'ক্রুশের চিহ্ন',
	inline_en: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
	inline_bn: 'পিতা ও পুত্র ও পবিত্র আত্মার নামে। আমেন।'
};

/**
 * Generates the complete start-to-finish Rosary sequence for a given mystery set:
 * Opening Prayers → 5 Decades (with announcements & prayers) → Closing Prayers.
 */
export function buildRosaryFlow(mysteryType: RosaryMysteryType): RosaryFlowStep[] {
	const set = ROSARY_MYSTERIES[mysteryType];

	const opening: RosaryFlowStep = {
		id: 'opening',
		section: 'opening',
		order: 1,
		title_en: 'Opening Prayers',
		title_bn: 'প্রারম্ভিক প্রার্থনা',
		prayers: [
			{ id: 'open-sign', ...SIGN_OF_THE_CROSS },
			{
				id: 'open-creed',
				label_en: 'Apostles’ Creed',
				label_bn: 'প্রেরিতগণের বিশ্বাসমন্ত্র',
				slug: 'apostles-creed'
			},
			{
				id: 'open-our-father',
				label_en: 'Our Father',
				label_bn: 'প্রভুর প্রার্থনা',
				slug: 'our-father'
			},
			{
				id: 'open-hail-mary',
				label_en: 'Hail Mary',
				label_bn: 'প্রণাম মারীয়া',
				slug: 'hail-mary',
				repeat: 3,
				note_en: 'For an increase of Faith, Hope, and Charity',
				note_bn: 'বিশ্বাস, আশা ও ভালোবাসা বৃদ্ধির জন্য'
			},
			{
				id: 'open-glory-be',
				label_en: 'Glory Be',
				label_bn: 'ত্রিত্বের জয়',
				slug: 'glory-be'
			}
		]
	};

	const decades: RosaryFlowStep[] = set.decades.map((d) => ({
		id: `decade-${d.number}`,
		section: 'decades',
		order: d.number + 1,
		decadeNumber: d.number,
		title_en: `${d.number}. ${d.title_en}`,
		title_bn: `${d.number}. ${d.title_bn}`,
		subtitle_en: `${set.name_en} · Decade ${d.number} of 5`,
		subtitle_bn: d.scripture_bn || undefined,
		prayers: [
			{
				id: `d${d.number}-our-father`,
				label_en: 'Our Father',
				label_bn: 'প্রভুর প্রার্থনা',
				slug: 'our-father'
			},
			{
				id: `d${d.number}-hail-mary`,
				label_en: 'Hail Mary',
				label_bn: 'প্রণাম মারীয়া',
				slug: 'hail-mary',
				repeat: 10
			},
			{
				id: `d${d.number}-glory-be`,
				label_en: 'Glory Be',
				label_bn: 'ত্রিত্বের জয়',
				slug: 'glory-be'
			},
			{
				id: `d${d.number}-fatima`,
				label_en: 'Fatima Prayer (O My Jesus)',
				label_bn: 'ফাতিমা প্রার্থনা (হে আমার যিশু)',
				slug: 'fatima-prayer'
			}
		]
	}));

	const closing: RosaryFlowStep = {
		id: 'closing',
		section: 'closing',
		order: 7,
		title_en: 'Closing Prayers',
		title_bn: 'সমাপনী প্রার্থনা',
		prayers: [
			{
				id: 'close-salve',
				label_en: 'Hail, Holy Queen (Salve Regina)',
				label_bn: 'প্রণাম রাণী',
				slug: 'salve-regina'
			},
			{
				id: 'close-litany',
				label_en: 'Litany of Loreto',
				label_bn: 'ধন্যা কুমারী মারীয়ার স্তব',
				slug: 'litany-of-loreto',
				optional: true
			},
			{
				id: 'close-st-michael',
				label_en: 'Prayer to St. Michael',
				label_bn: 'সাধু মিখাইলের নিকট প্রার্থনা',
				slug: 'st-michael',
				optional: true
			},
			{ id: 'close-sign', ...SIGN_OF_THE_CROSS }
		]
	};

	return [opening, ...decades, closing];
}
