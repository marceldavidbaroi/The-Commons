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
	ferial: { label: 'Ferial', short: '·' }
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

export function renderLiturgicalMarkdown(md: string, options?: { stripLeadingH1?: boolean }): string {
	const source = options?.stripLeadingH1 ? md.replace(/^\s*#\s+[^\r\n]+(?:\r?\n)+/, '') : md;
	return marked.parse(source, { async: false }) as string;
}

const BIBLE_BOOK_BN: Record<string, string> = {
	Gen: 'আদিপুস্তক',
	Exod: 'যাত্রাপুস্তক',
	Lev: 'লেবীয়',
	Num: 'গণনাপুস্তক',
	Deut: 'দ্বিতীয় বিবরণ',
	Josh: 'যিশু',
	Judg: 'বিচারকগণ',
	'1 Sam': '১ শমূয়েল',
	'2 Sam': '২ শমূয়েল',
	'1 Kgs': '১ রাজাবলি',
	'2 Kgs': '২ রাজাবলি',
	'2 Chr': '২ বংশাবলি',
	Neh: 'নহিমিয়',
	'2 Macc': '২ মাকাবীয়',
	Job: 'ইয়োব',
	Ps: 'গীতসংহিতা',
	Prov: 'হিতোপদেশ',
	Eccl: 'উপদেশক',
	Song: 'পরমগীত',
	Wis: 'প্রজ্ঞা',
	Sir: 'সিরাক',
	Isa: 'যিশাইয়',
	Jer: 'যিরমিয়',
	Bar: 'বারূখ',
	Ezek: 'যিহিষ্কেল',
	Dan: 'দানিয়েল',
	Hos: 'হোশেয়',
	Joel: 'যোয়েল',
	Amos: 'আমোস',
	Jonah: 'যোনা',
	Mic: 'মীখা',
	Hab: 'হবক্কূক',
	Zeph: 'সফনিয়',
	Zech: 'সখরিয়',
	Mal: 'মালাখি',
	Matt: 'মথি',
	Mark: 'মার্ক',
	Luke: 'লূক',
	John: 'যোহন',
	Acts: 'প্রেরিত',
	Rom: 'রোমীয়',
	'1 Cor': '১ করিন্থীয়',
	'2 Cor': '২ করিন্থীয়',
	Gal: 'গালাতীয়',
	Eph: 'ইফিষীয়',
	Phil: 'ফিলিপীয়',
	Col: 'কলসীয়',
	'1 Thess': '১ থিষলনীকীয়',
	'2 Thess': '২ থিষলনীকীয়',
	'1 Tim': '১ তীমথিয়',
	'2 Tim': '২ তীমথিয়',
	Titus: 'তীত',
	Phlm: 'ফিলীমন',
	Heb: 'ইব্রীয়',
	Jas: 'যাকোব',
	'1 Pet': '১ পিতর',
	'2 Pet': '২ পিতর',
	'1 John': '১ যোহন',
	Rev: 'প্রকাশিত বাক্য'
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

export function toBanglaDigits(input: string): string {
	return input.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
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
