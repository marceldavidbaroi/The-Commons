import type { PrayerSlot } from '../types';

export interface PrayerDoc {
	slug: string;
	title_en: string;
	title_bn: string;
	category: string;
	season?: string;
	slot?: PrayerSlot;
	summary_en: string;
	summary_bn: string;
	about_en?: string;
	about_bn?: string;
	source_en?: string;
	source_bn?: string;
	status_en?: 'draft' | 'verified';
	status_bn?: 'draft' | 'verified';
	body: string;
}

export interface SeasonStudyDoc {
	slug: string;
	title_en: string;
	title_bn: string;
	color: string;
	body: string;
}

export interface TermGuideDoc {
	slug: string;
	title_en: string;
	title_bn: string;
	category: string;
	body: string;
}

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
	if (!match) return { meta: {}, body: raw.trim() };

	const meta: Record<string, string> = {};
	for (const line of match[1].split(/\r?\n/)) {
		const idx = line.indexOf(':');
		if (idx === -1) continue;
		const key = line.slice(0, idx).trim();
		const value = line.slice(idx + 1).trim();
		if (key) meta[key] = value;
	}
	return { meta, body: match[2].trim() };
}

const prayerFiles = import.meta.glob<string>('./prayers/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const seasonFiles = import.meta.glob<string>('./seasons/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const guideFiles = import.meta.glob<string>('./guides/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

export const PRAYERS: Record<string, PrayerDoc> = {};
for (const [path, raw] of Object.entries(prayerFiles)) {
	const { meta, body } = parseFrontmatter(raw);
	const fallbackSlug = path.split('/').pop()?.replace(/\.md$/, '') ?? '';
	const slug = meta.slug || fallbackSlug;
	PRAYERS[slug] = {
		slug,
		title_en: meta.title_en ?? slug,
		title_bn: meta.title_bn ?? '',
		category: meta.category ?? 'core',
		season: meta.season,
		slot: meta.slot as PrayerSlot | undefined,
		summary_en: meta.summary_en ?? '',
		summary_bn: meta.summary_bn ?? '',
		about_en: meta.about_en || undefined,
		about_bn: meta.about_bn || undefined,
		source_en: meta.source_en || undefined,
		source_bn: meta.source_bn || undefined,
		status_en: (meta.status_en as 'draft' | 'verified' | undefined) || undefined,
		status_bn: (meta.status_bn as 'draft' | 'verified' | undefined) || undefined,
		body
	};
}

export const SEASON_GUIDES: Record<string, SeasonStudyDoc> = {};
for (const [path, raw] of Object.entries(seasonFiles)) {
	const { meta, body } = parseFrontmatter(raw);
	const fallbackSlug = path.split('/').pop()?.replace(/\.md$/, '') ?? '';
	const slug = meta.slug || fallbackSlug;
	SEASON_GUIDES[slug] = {
		slug,
		title_en: meta.title_en ?? slug,
		title_bn: meta.title_bn ?? '',
		color: meta.color ?? 'green',
		body
	};
}

export function getPrayer(slug: string): PrayerDoc | undefined {
	return PRAYERS[slug];
}

export function getSeasonGuide(slug: string): SeasonStudyDoc | undefined {
	return SEASON_GUIDES[slug];
}

export const TERM_GUIDES: Record<string, TermGuideDoc> = {};
for (const [path, raw] of Object.entries(guideFiles)) {
	const { meta, body } = parseFrontmatter(raw);
	const fallbackSlug = path.split('/').pop()?.replace(/\.md$/, '') ?? '';
	const slug = meta.slug || fallbackSlug;
	TERM_GUIDES[slug] = {
		slug,
		title_en: meta.title_en ?? slug,
		title_bn: meta.title_bn ?? '',
		category: meta.category ?? 'Terms',
		body
	};
}

export type LibraryCategoryId = 'basics' | 'prayers' | 'apostles' | 'map' | 'churches';

export interface LibraryEntry {
	slug: string;
	category: LibraryCategoryId;
	title_en: string;
	title_bn: string;
	subtitle?: string;
	feast_date?: string; // Optional 'MM-DD' for calendar cross-linking
	role?: 'apostle' | 'follower';
	circle?: 'inner' | 'twelve' | 'follower';
	order?: number;
	region?: string;
	symbol?: string;
	before?: string;
	before_bn?: string;
	called?: string;
	called_bn?: string;
	later?: string;
	later_bn?: string;
	from_to?: string;
	from_to_bn?: string;
	modern_name?: string;
	modern_name_bn?: string;
	map_group?: 'jesus' | 'apostles' | 'followers';
	period?: string;
	period_bn?: string;
	bible_refs?: string[];
	body: string;
	prayerDoc?: PrayerDoc;
}

export interface LibraryCategoryMeta {
	id: LibraryCategoryId;
	label: string;
	label_bn: string;
	entries: LibraryEntry[];
}

export function getTermGuide(slug: string): TermGuideDoc | undefined {
	return TERM_GUIDES[slug];
}

const apostleFiles = import.meta.glob<string>('./apostles/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const churchFiles = import.meta.glob<string>('./churches/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const mapFiles = import.meta.glob<string>('./map/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

function loadGenericLibraryEntries(
	files: Record<string, string>,
	category: LibraryCategoryId
): LibraryEntry[] {
	return Object.entries(files)
		.map(([path, raw]) => {
			const { meta, body } = parseFrontmatter(raw);
			const fallbackSlug = path.split('/').pop()?.replace(/\.md$/, '') ?? '';
			const slug = meta.slug || fallbackSlug;
			const parsedOrder = meta.order ? Number(meta.order) : undefined;
			return {
				slug,
				category,
				title_en: meta.title_en ?? slug,
				title_bn: meta.title_bn ?? '',
				subtitle: meta.subtitle || meta.summary_en || undefined,
				feast_date: meta.feast_date || undefined,
				role: (meta.role as LibraryEntry['role']) || undefined,
				circle: (meta.circle as LibraryEntry['circle']) || undefined,
				order: Number.isFinite(parsedOrder) ? parsedOrder : undefined,
				region: meta.region || undefined,
				symbol: meta.symbol || undefined,
				before: meta.before || undefined,
				before_bn: meta.before_bn || undefined,
				called: meta.called || undefined,
				called_bn: meta.called_bn || undefined,
				later: meta.later || undefined,
				later_bn: meta.later_bn || undefined,
				from_to: meta.from_to || undefined,
				from_to_bn: meta.from_to_bn || undefined,
				modern_name: meta.modern_name || undefined,
				modern_name_bn: meta.modern_name_bn || undefined,
				map_group:
					category === 'map'
						? ((meta.map_group as LibraryEntry['map_group']) || 'jesus')
						: undefined,
				period: meta.period || undefined,
				period_bn: meta.period_bn || undefined,
				bible_refs: meta.bible_refs
					? meta.bible_refs
							.split(';')
							.map((s) => s.trim())
							.filter(Boolean)
					: undefined,
				body
			};
		})
		.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.title_en.localeCompare(b.title_en));
}

const basicsEntries: LibraryEntry[] = Object.values(TERM_GUIDES).map((g) => ({
	slug: g.slug,
	category: 'basics',
	title_en: g.title_en,
	title_bn: g.title_bn,
	subtitle: g.category,
	body: g.body
}));

const prayerEntries: LibraryEntry[] = Object.values(PRAYERS).map((p) => ({
	slug: p.slug,
	category: 'prayers',
	title_en: p.title_en,
	title_bn: p.title_bn,
	subtitle: p.category,
	body: p.body,
	prayerDoc: p
}));

const apostleEntries = loadGenericLibraryEntries(apostleFiles, 'apostles');
const mapEntries = loadGenericLibraryEntries(mapFiles, 'map');
const churchEntries = loadGenericLibraryEntries(churchFiles, 'churches');

const ALL_CATEGORY_DEFS: LibraryCategoryMeta[] = [
	{ id: 'basics', label: 'Basics', label_bn: 'মূল পরিচিতি', entries: basicsEntries },
	{ id: 'prayers', label: 'Prayers', label_bn: 'প্রার্থনা', entries: prayerEntries },
	{ id: 'apostles', label: 'Apostles & Followers', label_bn: 'প্রেরিত ও শিষ্যগণ', entries: apostleEntries },
	{ id: 'map', label: 'Map', label_bn: 'মানচিত্র', entries: mapEntries },
	{ id: 'churches', label: 'Churches', label_bn: 'গির্জা', entries: churchEntries }
];

/** Active library categories (auto-includes Apostles/Churches once .md files exist). */
export const LIBRARY_CATEGORIES: LibraryCategoryMeta[] = ALL_CATEGORY_DEFS.filter(
	(c) => c.entries.length > 0
);
