import { marked } from 'marked';
import { parseIsoDate, toIsoDate } from './engine';
import type { LiturgicalRank } from './types';

export const RANK_LABELS: Record<LiturgicalRank, { label: string; short: string }> = {
	triduum: { label: 'Triduum', short: 'T' },
	solemnity: { label: 'Solemnity', short: 'S' },
	privileged_sunday: { label: 'Sunday', short: 'Sun' },
	feast: { label: 'Feast', short: 'F' },
	ordinary_sunday: { label: 'Sunday', short: 'Sun' },
	obligatory_memorial: { label: 'Memorial', short: 'M' },
	optional_memorial: { label: 'Opt. Memorial', short: 'm' },
	ferial: { label: 'Weekday', short: '·' }
};

export function getLocalTodayIso(): string {
	const now = new Date();
	return toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function formatDisplayDate(iso: string): string {
	const { year, month, day } = parseIsoDate(iso);
	const d = new Date(Date.UTC(year, month - 1, day));
	return d.toLocaleDateString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC'
	});
}

export function formatShortDate(iso: string): string {
	const { year, month, day } = parseIsoDate(iso);
	const d = new Date(Date.UTC(year, month - 1, day));
	return d.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		timeZone: 'UTC'
	});
}

export function getBibleSearchUrl(citation: string): string {
	return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(citation)}&version=RSVCE`;
}

export function getUsccbReadingsUrl(iso: string): string {
	const { year, month, day } = parseIsoDate(iso);
	const mm = String(month).padStart(2, '0');
	const dd = String(day).padStart(2, '0');
	const yy = String(year).slice(-2);
	return `https://bible.usccb.org/bible/readings/${mm}${dd}${yy}.cfm`;
}

export type UniversalisHour = 'lauds' | 'vespers' | 'compline' | 'readings' | 'mass';

export function getUniversalisUrl(iso: string, hour: UniversalisHour): string {
	const { year, month, day } = parseIsoDate(iso);
	const yyyy = String(year);
	const mm = String(month).padStart(2, '0');
	const dd = String(day).padStart(2, '0');
	return `https://universalis.com/${yyyy}${mm}${dd}/${hour}.htm`;
}

export interface LiturgicalExternalLink {
	id: string;
	label: string;
	href: string;
}

export function getLiturgicalExternalLinks(iso: string): LiturgicalExternalLink[] {
	return [
		{ id: 'usccb', label: 'USCCB Readings', href: getUsccbReadingsUrl(iso) },
		{ id: 'mass', label: 'Mass Propers', href: getUniversalisUrl(iso, 'mass') },
		{ id: 'lauds', label: 'Lauds', href: getUniversalisUrl(iso, 'lauds') },
		{ id: 'vespers', label: 'Vespers', href: getUniversalisUrl(iso, 'vespers') },
		{ id: 'compline', label: 'Compline', href: getUniversalisUrl(iso, 'compline') },
		{ id: 'office', label: 'Office of Readings', href: getUniversalisUrl(iso, 'readings') }
	];
}

export function renderLiturgicalMarkdown(md: string, options?: { stripLeadingH1?: boolean }): string {
	const source = options?.stripLeadingH1 ? md.replace(/^\s*#\s+[^\r\n]+(?:\r?\n)+/, '') : md;
	return marked.parse(source, { async: false, breaks: true }) as string;
}

export type PrayerLang = 'bn' | 'en';

export function splitPrayerBody(md: string): { en: string; bn: string } {
	const enMatch = md.match(/###\s+English\s*\r?\n([\s\S]*?)(?=\r?\n###\s+|$)/i);
	const bnMatch = md.match(/###\s+বাংলা[^\r\n]*\r?\n([\s\S]*?)(?=\r?\n###\s+|$)/i);
	return {
		en: enMatch ? enMatch[1].trim() : '',
		bn: bnMatch ? bnMatch[1].trim() : ''
	};
}

export function renderPrayerMarkdown(md: string, lang: PrayerLang): string {
	const parts = splitPrayerBody(md);
	if (parts.en && parts.bn) {
		return renderLiturgicalMarkdown(lang === 'en' ? parts.en : parts.bn);
	}
	return renderLiturgicalMarkdown(md);
}

const BIBLE_BOOK_BN: Record<string, string> = {
	Gen: 'আদিপুস্তক',
	Exod: 'যাত্রাপুস্তক',
	Lev: 'লেবীয় পুস্তক',
	Num: 'গণনাপুস্তক',
	Deut: 'দ্বিতীয় বিবরণ',
	Josh: 'যোশুয়া',
	Judg: 'বিচারকগণ',
	Ruth: 'রুথ',
	'1 Sam': '১ শামুয়েল',
	'2 Sam': '২ শামুয়েল',
	'1 Kgs': '১ রাজাবলি',
	'2 Kgs': '২ রাজাবলি',
	'1 Chr': '১ বংশাবলি',
	'2 Chr': '২ বংশাবলি',
	Ezra: 'এজরা',
	Neh: 'নেহেমিয়া',
	Tob: 'তোবিত',
	Jdt: 'যুদিথ',
	Esth: 'এস্থার',
	'1 Macc': '১ মাকাবীয়',
	'2 Macc': '২ মাকাবীয়',
	Job: 'যোব',
	Ps: 'সামসঙ্গীত',
	Prov: 'প্রবচনমালা',
	Eccl: 'উপদেশক',
	Song: 'পরম গীত',
	Wis: 'প্রজ্ঞা পুস্তক',
	Sir: 'বেন-সিরা',
	Isa: 'ইশাইয়া',
	Jer: 'যেরেমিয়া',
	Lam: 'বিলাপ-গাথা',
	Bar: 'বারুক',
	Ezek: 'এজেকিয়েল',
	Dan: 'দানিয়েল',
	Hos: 'হোশেয়া',
	Joel: 'যোয়েল',
	Amos: 'আমোস',
	Obad: 'ওবাদিয়া',
	Jonah: 'যোনা',
	Mic: 'মিখা',
	Nah: 'নাহুম',
	Hab: 'হাবাকুক',
	Zeph: 'জেফানিয়া',
	Hag: 'হগয়',
	Zech: 'জাখারিয়া',
	Mal: 'মালাখি',
	Matt: 'মথি',
	Mark: 'মার্ক',
	Luke: 'লূক',
	John: 'যোহন',
	Acts: 'প্রেরিত চরিত',
	Rom: 'রোমীয়',
	'1 Cor': '১ করিন্থীয়',
	'2 Cor': '২ করিন্থীয়',
	Gal: 'গালাতীয়',
	Eph: 'এফেসীয়',
	Phil: 'ফিলিপ্পীয়',
	Col: 'কলসীয়',
	'1 Thess': '১ থেসালোনিকীয়',
	'2 Thess': '২ থেসালোনিকীয়',
	'1 Tim': '১ তিমথি',
	'2 Tim': '২ তিমথি',
	Titus: 'তীত',
	Phlm: 'ফিলেমন',
	Heb: 'হিব্রু',
	Jas: 'যাকোব',
	'1 Pet': '১ পিতর',
	'2 Pet': '২ পিতর',
	'1 John': '১ যোহন',
	'2 John': '২ যোহন',
	'3 John': '৩ যোহন',
	Jude: 'যুদা',
	Rev: 'ঐশপ্রকাশ'
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

export function toBanglaDigits(input: string): string {
	return input.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

const NEW_TESTAMENT_BOOKS = new Set([
	'Matt',
	'Mark',
	'Luke',
	'John',
	'Acts',
	'Rom',
	'1 Cor',
	'2 Cor',
	'Gal',
	'Eph',
	'Phil',
	'Col',
	'1 Thess',
	'2 Thess',
	'1 Tim',
	'2 Tim',
	'Titus',
	'Phlm',
	'Heb',
	'Jas',
	'1 Pet',
	'2 Pet',
	'1 John',
	'2 John',
	'3 John',
	'Jude',
	'Rev'
]);

export type Testament = 'OT' | 'NT';

export function getTestament(citation: string): Testament | null {
	const match = citation.match(/^([1-3]?\s*[A-Za-z]+)\s+/);
	if (!match) return null;
	const bookEn = match[1].trim();
	if (NEW_TESTAMENT_BOOKS.has(bookEn)) return 'NT';
	if (bookEn in BIBLE_BOOK_BN) return 'OT';
	return null;
}

/**
 * Converts a Biblical citation (e.g. "Matt 6:1-6, 16-18") into Bangla
 * (e.g. "মথি ৬:১-৬, ১৬-১৮").
 */
export function formatCitationBangla(citation: string): string {
	const match = citation.match(/^([1-3]?\s*[A-Za-z]+)\s+(.*)$/);
	if (!match) return toBanglaDigits(citation);
	const bookEn = match[1].trim();
	const rest = match[2];
	const bookBn = BIBLE_BOOK_BN[bookEn] ?? bookEn;
	return `${bookBn} ${toBanglaDigits(rest)}`;
}
