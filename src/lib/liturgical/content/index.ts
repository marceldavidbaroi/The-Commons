export interface PrayerDoc {
	slug: string;
	title_en: string;
	title_bn: string;
	category: string;
	season?: string;
	summary_en: string;
	summary_bn: string;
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
		summary_en: meta.summary_en ?? '',
		summary_bn: meta.summary_bn ?? '',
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

export function getTermGuide(slug: string): TermGuideDoc | undefined {
	return TERM_GUIDES[slug];
}
