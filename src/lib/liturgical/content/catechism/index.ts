import compendiumData from './compendium.json';
import scriptureData from './scripture.json';
import {
	CATECHISM_STAGES,
	STAGE_ORDER,
	getStageMeta,
	isStageId,
	type CatechismStageId,
	type CatechismStageMeta
} from './stages';

export type { CatechismStageId, CatechismStageMeta };
export { CATECHISM_STAGES, STAGE_ORDER, getStageMeta, isStageId };

export interface CompendiumQA {
	number: number;
	part: 1 | 2 | 3 | 4;
	section: string;
	question: string;
	answer: string;
	ccc_refs: string[];
	source_url: string;
}

export interface CompendiumFormula {
	id: string;
	title: string;
	stage: 'believe' | 'worship' | 'live' | 'pray';
	items: string[];
	source_url: string;
}

export interface CompendiumDataset {
	imported_at: string;
	source_url: string;
	qas: CompendiumQA[];
	formulas: CompendiumFormula[];
}

export interface ScriptureVerse {
	ref: string;
	text: string;
	source_url: string;
}

export interface CatechismLesson {
	slug: string;
	stage: CatechismStageId;
	order: number;
	title: string;
	compendium_ids: number[];
	ccc_refs: string[];
	scripture_refs: string[];
	related_lessons: string[];
	related_prayers: string[];
	related_seasons: string[];
	status: 'draft' | 'verified';
	source_url: string;
	core_idea: string;
	go_deeper: string[];
	reflection: string;
	pray_or_practice: string;
	pray_or_practice_label: 'Pray With This' | 'Practice';
}

const COMPENDIUM = compendiumData as CompendiumDataset;
const SCRIPTURE_LIST = scriptureData as ScriptureVerse[];

export const COMPENDIUM_SOURCE_URL = COMPENDIUM.source_url;
export const COMPENDIUM_QAS: CompendiumQA[] = COMPENDIUM.qas;
export const COMPENDIUM_FORMULAS: CompendiumFormula[] = COMPENDIUM.formulas;
export const SCRIPTURE_VERSES: ScriptureVerse[] = SCRIPTURE_LIST;

const QA_BY_NUMBER = new Map<number, CompendiumQA>(COMPENDIUM_QAS.map((qa) => [qa.number, qa]));
const FORMULA_BY_ID = new Map<string, CompendiumFormula>(
	COMPENDIUM_FORMULAS.map((f) => [f.id, f])
);
const SCRIPTURE_BY_REF = new Map<string, ScriptureVerse>(
	SCRIPTURE_VERSES.map((v) => [v.ref, v])
);

function stripQuotes(value: string): string {
	const trimmed = value.trim();
	if (
		(trimmed.startsWith('"') && trimmed.endsWith('"')) ||
		(trimmed.startsWith("'") && trimmed.endsWith("'"))
	) {
		return trimmed.slice(1, -1);
	}
	return trimmed;
}

function parseArrayValue(raw: string): string[] {
	const trimmed = raw.trim();
	if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) {
		return trimmed ? [stripQuotes(trimmed)] : [];
	}
	const inner = trimmed.slice(1, -1).trim();
	if (!inner) return [];
	return inner
		.split(',')
		.map((part) => stripQuotes(part))
		.filter((part) => part.length > 0);
}

function parseNumberArray(raw: string): number[] {
	return parseArrayValue(raw)
		.map((item) => Number(item))
		.filter((num) => Number.isFinite(num) && num > 0);
}

export function parseLessonMarkdown(raw: string, fallbackSlug = ''): CatechismLesson {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
	if (!match) {
		throw new Error(`Lesson "${fallbackSlug}" is missing YAML frontmatter.`);
	}

	const meta: Record<string, string> = {};
	for (const line of match[1].split(/\r?\n/)) {
		const idx = line.indexOf(':');
		if (idx === -1) continue;
		const key = line.slice(0, idx).trim();
		const value = line.slice(idx + 1).trim();
		if (key) meta[key] = value;
	}

	const sections: Record<string, string> = {};
	let currentHeading = '';
	const lines = match[2].split(/\r?\n/);
	for (const line of lines) {
		const headingMatch = line.match(/^##\s+(.+)$/);
		if (headingMatch) {
			currentHeading = headingMatch[1].trim().toLowerCase();
			if (!(currentHeading in sections)) sections[currentHeading] = '';
			continue;
		}
		if (currentHeading) {
			sections[currentHeading] += (sections[currentHeading] ? '\n' : '') + line;
		}
	}

	const goDeeperLines = (sections['go deeper'] ?? '')
		.split(/\r?\n/)
		.map((line) => line.replace(/^[-*]\s+/, '').trim())
		.filter(Boolean);

	const hasPractice = Boolean(sections['practice']?.trim());
	const prayOrPracticeLabel: 'Pray With This' | 'Practice' = hasPractice
		? 'Practice'
		: 'Pray With This';
	const prayOrPractice = (hasPractice ? sections['practice'] : sections['pray with this'] ?? '').trim();

	const stageRaw = stripQuotes(meta.stage ?? 'orientation');
	if (!isStageId(stageRaw)) {
		throw new Error(`Invalid stage "${stageRaw}" in lesson "${meta.slug ?? fallbackSlug}"`);
	}

	return {
		slug: stripQuotes(meta.slug ?? fallbackSlug),
		stage: stageRaw,
		order: Number(meta.order ?? 0),
		title: stripQuotes(meta.title ?? fallbackSlug),
		compendium_ids: parseNumberArray(meta.compendium_ids ?? '[]'),
		ccc_refs: parseArrayValue(meta.ccc_refs ?? '[]'),
		scripture_refs: parseArrayValue(meta.scripture_refs ?? '[]'),
		related_lessons: parseArrayValue(meta.related_lessons ?? '[]'),
		related_prayers: parseArrayValue(meta.related_prayers ?? '[]'),
		related_seasons: parseArrayValue(meta.related_seasons ?? '[]'),
		status: stripQuotes(meta.status ?? 'draft') === 'verified' ? 'verified' : 'draft',
		source_url: stripQuotes(meta.source_url ?? COMPENDIUM_SOURCE_URL),
		core_idea: (sections['core idea'] ?? '').trim(),
		go_deeper: goDeeperLines,
		reflection: (sections['reflection'] ?? '').trim(),
		pray_or_practice: prayOrPractice,
		pray_or_practice_label: prayOrPracticeLabel
	};
}

const lessonFiles = import.meta.glob<string>('./lessons/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

export const CATECHISM_LESSONS: CatechismLesson[] = Object.entries(lessonFiles)
	.map(([path, raw]) => {
		const fallbackSlug = path.split('/').pop()?.replace(/\.md$/, '') ?? '';
		return parseLessonMarkdown(raw, fallbackSlug);
	})
	.sort((a, b) => {
		const stageDiff = STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage);
		if (stageDiff !== 0) return stageDiff;
		return a.order - b.order;
	});

const LESSON_BY_SLUG = new Map<string, CatechismLesson>(
	CATECHISM_LESSONS.map((lesson) => [lesson.slug, lesson])
);

export interface CompendiumSection {
	slug: string;
	part: 1 | 2 | 3 | 4;
	order: number;
	title: string;
	start_number: number;
	end_number: number;
	qa_count: number;
	qas: CompendiumQA[];
}

export interface CompendiumPartMeta {
	part: 1 | 2 | 3 | 4;
	short_label: string;
	title: string;
	subtitle: string;
	qa_count: number;
	section_count: number;
}

const PART_META_BASE: { part: 1 | 2 | 3 | 4; short_label: string; title: string; subtitle: string }[] = [
	{
		part: 1,
		short_label: 'Believe',
		title: 'Part 1: The Profession of Faith',
		subtitle: 'Creed, Revelation, Trinity, Creation, Christ & the Church'
	},
	{
		part: 2,
		short_label: 'Worship',
		title: 'Part 2: The Celebration of the Christian Mystery',
		subtitle: 'Liturgy, the Seven Sacraments, Sacramentals & Funerals'
	},
	{
		part: 3,
		short_label: 'Live',
		title: 'Part 3: Life in Christ',
		subtitle: 'Dignity, Beatitudes, Virtues, Grace & the Ten Commandments'
	},
	{
		part: 4,
		short_label: 'Pray',
		title: 'Part 4: Christian Prayer',
		subtitle: 'Revelation, Tradition, Life of Prayer & the Our Father'
	}
];

function formatSectionTitle(raw: string): string {
	const cleaned = raw.replace(/\s+/g, ' ').trim();
	// Convert ALL-CAPS Vatican headings to readable Title Case while preserving short acronyms
	if (cleaned === cleaned.toUpperCase() && /[A-Z]{4,}/.test(cleaned)) {
		return cleaned
			.toLowerCase()
			.replace(/(^|[\s“‘(-])([a-z])/g, (_, prefix: string, ch: string) => prefix + ch.toUpperCase());
	}
	return cleaned;
}

export const COMPENDIUM_SECTIONS: CompendiumSection[] = (() => {
	const sections: CompendiumSection[] = [];
	let current: CompendiumSection | null = null;
	let currentKey = '';

	for (const qa of COMPENDIUM_QAS) {
		const key = `${qa.part}::${qa.section}`;
		if (!current || key !== currentKey) {
			currentKey = key;
			current = {
				slug: `compendium-p${qa.part}-${qa.number}-${qa.number}`,
				part: qa.part,
				order: sections.length + 1,
				title: formatSectionTitle(qa.section),
				start_number: qa.number,
				end_number: qa.number,
				qa_count: 1,
				qas: [qa]
			};
			sections.push(current);
		} else {
			current.end_number = qa.number;
			current.qa_count += 1;
			current.slug = `compendium-p${current.part}-${current.start_number}-${current.end_number}`;
			current.qas.push(qa);
		}
	}
	return sections;
})();

const SECTION_BY_SLUG = new Map<string, CompendiumSection>(
	COMPENDIUM_SECTIONS.map((s) => [s.slug, s])
);

export const COMPENDIUM_PARTS: CompendiumPartMeta[] = PART_META_BASE.map((base) => {
	const partSections = COMPENDIUM_SECTIONS.filter((s) => s.part === base.part);
	return {
		...base,
		section_count: partSections.length,
		qa_count: partSections.reduce((sum, s) => sum + s.qa_count, 0)
	};
});

export function getCompendiumSection(slug: string): CompendiumSection | undefined {
	return SECTION_BY_SLUG.get(slug);
}

export function getCompendiumPartSections(part: 1 | 2 | 3 | 4): CompendiumSection[] {
	return COMPENDIUM_SECTIONS.filter((s) => s.part === part);
}

export function getAdjacentCompendiumSections(slug: string): {
	prev: CompendiumSection | null;
	next: CompendiumSection | null;
} {
	const idx = COMPENDIUM_SECTIONS.findIndex((s) => s.slug === slug);
	if (idx === -1) return { prev: null, next: null };
	return {
		prev: idx > 0 ? COMPENDIUM_SECTIONS[idx - 1] : null,
		next: idx < COMPENDIUM_SECTIONS.length - 1 ? COMPENDIUM_SECTIONS[idx + 1] : null
	};
}

export interface DailyCatechismItem {
	slug: string;
	kind: 'lesson' | 'section';
	level: 1 | 2;
	label: string;
	title: string;
	preview: string;
	href: string;
}

export interface DailyCatechismQueue {
	items: DailyCatechismItem[];
	bonusItem: DailyCatechismItem | null;
	doneToday: boolean;
	caughtUpFromMissedDay: boolean;
	completedCount: number;
	totalCount: number;
}

export const CATECHISM_DAILY_SEQUENCE: DailyCatechismItem[] = [
	...CATECHISM_LESSONS.map((lesson) => {
		const stage = getStageMeta(lesson.stage);
		return {
			slug: lesson.slug,
			kind: 'lesson' as const,
			level: 1 as const,
			label: `Level 1 · ${stage?.title ?? lesson.stage}`,
			title: lesson.title,
			preview: lesson.core_idea,
			href: `/faith/catechism/${lesson.slug}`
		};
	}),
	...COMPENDIUM_SECTIONS.map((section) => {
		const part = COMPENDIUM_PARTS.find((p) => p.part === section.part);
		const firstQa = section.qas[0];
		const rawPreview = firstQa ? `${firstQa.question} — ${firstQa.answer}` : '';
		return {
			slug: section.slug,
			kind: 'section' as const,
			level: 2 as const,
			label: `Level 2 · ${part?.title ?? `Part ${section.part}`}`,
			title: section.title,
			preview: rawPreview.length > 180 ? `${rawPreview.slice(0, 180).trim()}…` : rawPreview,
			href: `/faith/catechism/compendium/${section.slug}`
		};
	})
];

function toLocalDateKey(iso: string): string {
	return iso.slice(0, 10);
}

function diffDays(earlierIso: string, laterIso: string): number {
	const a = Date.parse(`${earlierIso}T00:00:00Z`);
	const b = Date.parse(`${laterIso}T00:00:00Z`);
	if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
	return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

/**
 * Compute the gentle daily Catechism reading queue:
 * - Sequence: Level 1 (27 lessons) -> Level 2 (89 Compendium sections)
 * - Minimum 1 item per day; capped at 2 unread items if a previous day was missed
 * - If at least 1 item was completed today, returns doneToday=true + 1 optional bonusItem
 */
export function getDailyCatechismQueue(
	progressMap: Map<string, { status: string; completed_at: string | null }>,
	todayIso: string
): DailyCatechismQueue {
	const unread: DailyCatechismItem[] = [];
	let completedCount = 0;
	let completedToday = false;
	let lastCompletedDate: string | null = null;

	for (const item of CATECHISM_DAILY_SEQUENCE) {
		const row = progressMap.get(item.slug);
		if (row?.status === 'completed') {
			completedCount += 1;
			if (row.completed_at) {
				const dateKey = toLocalDateKey(row.completed_at);
				if (dateKey === todayIso) completedToday = true;
				if (!lastCompletedDate || dateKey > lastCompletedDate) {
					lastCompletedDate = dateKey;
				}
			}
		} else {
			unread.push(item);
		}
	}

	const totalCount = CATECHISM_DAILY_SEQUENCE.length;

	if (unread.length === 0) {
		return {
			items: [],
			bonusItem: null,
			doneToday: true,
			caughtUpFromMissedDay: false,
			completedCount,
			totalCount
		};
	}

	if (completedToday) {
		return {
			items: [],
			bonusItem: unread[0] ?? null,
			doneToday: true,
			caughtUpFromMissedDay: false,
			completedCount,
			totalCount
		};
	}

	const missedPreviousDay =
		lastCompletedDate !== null && diffDays(lastCompletedDate, todayIso) >= 2;
	const maxItems = missedPreviousDay ? 2 : 1;

	return {
		items: unread.slice(0, maxItems),
		bonusItem: null,
		doneToday: false,
		caughtUpFromMissedDay: missedPreviousDay && unread.length >= 2,
		completedCount,
		totalCount
	};
}

export function getLesson(slug: string): CatechismLesson | undefined {
	return LESSON_BY_SLUG.get(slug);
}

export function getStageLessons(stage: CatechismStageId): CatechismLesson[] {
	return CATECHISM_LESSONS.filter((lesson) => lesson.stage === stage);
}

export function getStageFormulas(stage: CatechismStageId): CompendiumFormula[] {
	const meta = getStageMeta(stage);
	if (!meta) return [];
	return meta.formula_ids
		.map((id) => FORMULA_BY_ID.get(id))
		.filter((f): f is CompendiumFormula => Boolean(f));
}

export function resolveCompendiumQAs(ids: number[]): CompendiumQA[] {
	return ids
		.map((id) => QA_BY_NUMBER.get(id))
		.filter((qa): qa is CompendiumQA => Boolean(qa));
}

export function resolveScriptureVerses(refs: string[]): ScriptureVerse[] {
	return refs
		.map((ref) => SCRIPTURE_BY_REF.get(ref))
		.filter((v): v is ScriptureVerse => Boolean(v));
}

export function getAdjacentLessons(slug: string): {
	prev: CatechismLesson | null;
	next: CatechismLesson | null;
	isLastInStage: boolean;
} {
	const idx = CATECHISM_LESSONS.findIndex((lesson) => lesson.slug === slug);
	if (idx === -1) return { prev: null, next: null, isLastInStage: false };
	const current = CATECHISM_LESSONS[idx];
	const stageLessons = getStageLessons(current.stage);
	const isLastInStage = stageLessons[stageLessons.length - 1]?.slug === current.slug;
	return {
		prev: idx > 0 ? CATECHISM_LESSONS[idx - 1] : null,
		next: idx < CATECHISM_LESSONS.length - 1 ? CATECHISM_LESSONS[idx + 1] : null,
		isLastInStage
	};
}

export function searchCatechism(query: string): {
	lessons: CatechismLesson[];
	qas: CompendiumQA[];
} {
	const q = query.trim().toLowerCase();
	if (!q) return { lessons: CATECHISM_LESSONS, qas: [] };

	const numericMatch = q.match(/^#?(\d{1,3})$/);
	const targetNumber = numericMatch ? Number(numericMatch[1]) : null;

	const lessons = CATECHISM_LESSONS.filter(
		(lesson) =>
			lesson.title.toLowerCase().includes(q) ||
			lesson.core_idea.toLowerCase().includes(q) ||
			lesson.slug.includes(q) ||
			(targetNumber !== null && lesson.compendium_ids.includes(targetNumber))
	);

	const qas = COMPENDIUM_QAS.filter((qa) => {
		if (targetNumber !== null) return qa.number === targetNumber;
		return (
			qa.question.toLowerCase().includes(q) ||
			qa.answer.toLowerCase().includes(q) ||
			qa.section.toLowerCase().includes(q)
		);
	});

	return { lessons, qas };
}
