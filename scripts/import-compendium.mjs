#!/usr/bin/env node
/**
 * One-time importer for the official English Compendium of the Catechism of the Catholic Church.
 * Source: https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html
 * Output: src/lib/liturgical/content/catechism/compendium.json
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE_URL =
	'https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html';
const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = resolve(__dirname, '../src/lib/liturgical/content/catechism/compendium.json');

const NAMED_ENTITIES = {
	nbsp: ' ',
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	copy: '©',
	acute: '´',
	Aacute: 'Á',
	aacute: 'á',
	Acirc: 'Â',
	acirc: 'â',
	AElig: 'Æ',
	aelig: 'æ',
	Eacute: 'É',
	eacute: 'é',
	Iacute: 'Í',
	iacute: 'í',
	Oacute: 'Ó',
	oacute: 'ó',
	Uacute: 'Ú',
	uacute: 'ú',
	Egrave: 'È',
	egrave: 'è',
	Agrave: 'À',
	agrave: 'à',
	Ograve: 'Ò',
	ograve: 'ò',
	Ugrave: 'Ù',
	ugrave: 'ù',
	Igrave: 'Ì',
	igrave: 'ì',
	ccedil: 'ç',
	Ccedil: 'Ç',
	ntilde: 'ñ',
	Ntilde: 'Ñ',
	ndash: '–',
	mdash: '—',
	lsquo: '‘',
	rsquo: '’',
	ldquo: '“',
	rdquo: '”',
	hellip: '…',
	oelig: 'œ',
	OElig: 'Œ'
};

const FORMULA_STAGE_MAP = {
	'two-commandments-of-love': 'live',
	'golden-rule': 'live',
	beatitudes: 'live',
	'three-theological-virtues': 'live',
	'four-cardinal-virtues': 'live',
	'seven-gifts-of-the-holy-spirit': 'believe',
	'twelve-fruits-of-the-holy-spirit': 'live',
	'five-precepts-of-the-church': 'worship',
	'seven-corporal-works-of-mercy': 'live',
	'seven-spiritual-works-of-mercy': 'live',
	'seven-capital-sins': 'live',
	'four-last-things': 'believe'
};

function decodeEntities(text) {
	return text
		.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
		.replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
		.replace(/&([a-zA-Z]+);/g, (match, name) => NAMED_ENTITIES[name] ?? match);
}

function cleanText(html, { preserveParagraphs = false } = {}) {
	let s = html
		.replace(/<o:p>\s*<\/o:p>/gi, '')
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<br\s*\/?>/gi, preserveParagraphs ? '\n' : ' ')
		.replace(/<\/p>/gi, preserveParagraphs ? '\n\n' : ' ')
		.replace(/<\/li>/gi, preserveParagraphs ? '\n' : ' ')
		.replace(/<li[^>]*>/gi, '- ')
		.replace(/<\/blockquote>/gi, preserveParagraphs ? '\n\n' : ' ')
		.replace(/<[^>]+>/g, '');

	s = decodeEntities(s);

	if (preserveParagraphs) {
		return s
			.split(/\n{2,}/)
			.map((para) =>
				para
					.split('\n')
					.map((line) => line.replace(/[ \t\r]+/g, ' ').trim())
					.filter(Boolean)
					.join('\n')
			)
			.filter(Boolean)
			.join('\n\n')
			.trim();
	}

	return s.replace(/\s+/g, ' ').trim();
}

function isCccRefBlock(text) {
	const cleaned = text.replace(/\s+/g, ' ').trim();
	if (!cleaned) return false;
	return /^[\d,\s\-–—.;()a-zA-Z/]+$/.test(cleaned) && /\d/.test(cleaned) && cleaned.length < 160;
}

function parseCccRefs(html) {
	const raw = html
		.replace(/<o:p>\s*<\/o:p>/gi, '')
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<[^>]+>/g, '');
	return decodeEntities(raw)
		.split(/[\n,;]+/)
		.map((part) => part.replace(/\s+/g, ' ').trim())
		.filter((part) => /\d/.test(part));
}

function slugifyFormula(title) {
	return title
		.replace(/\(.*?\)/g, '')
		.replace(/:$/, '')
		.replace(/^the\s+/i, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

function findPartPositions(body) {
	const patterns = [
		{ part: 1, re: /<font[^>]*>\s*Part One\s*<\/font>|<b>\s*Part One\s*<\/b>/i },
		{ part: 2, re: /<font[^>]*>\s*Part Two\s*<\/font>|<b>\s*Part Two\s*<\/b>/i },
		{ part: 3, re: /<font[^>]*>\s*Part Three\s*<\/font>|<b>\s*Part Three\s*<\/b>/i },
		{ part: 4, re: /<font[^>]*>\s*Part Four\s*<\/font>|<b>\s*Part Four\s*<\/b>/i }
	];
	return patterns
		.map(({ part, re }) => {
			const match = re.exec(body);
			return match ? { part, index: match.index } : null;
		})
		.filter(Boolean)
		.sort((a, b) => a.index - b.index);
}

function isHeadingParagraph(pHtml) {
	const stripped = cleanText(pHtml);
	if (!stripped) return false;
	if (/^<p[^>]*align="center"/i.test(pHtml)) return true;
	if (/^<p[^>]*>\s*(?:<font[^>]*>\s*)?<b>\s*<a\s+name=/i.test(pHtml)) return true;
	if (/^(PART|SECTION|CHAPTER|ARTICLE|EXPRESSIONS OF PRAYER|THE BATTLE OF PRAYER)\b/i.test(stripped)) {
		return true;
	}
	return false;
}

function parseQAs(body) {
	const partPositions = findPartPositions(body);
	if (partPositions.length !== 4) {
		throw new Error(`Expected 4 Part markers, found ${partPositions.length}`);
	}

	// Match Q&A headings: handles `<p><b>1. Question?</b></p>`, `<p><b>598.</b>&nbsp;<b>Question?</b></p>`,
	// and `<p><b>568</b>.<b> Question?</b></p>`.
	const qRe =
		/<p[^>]*>\s*(?:<font[^>]*>\s*)?<b>\s*(\d{1,3})\.?(?:<\/b>\s*\.?\s*(?:&nbsp;|\s)*<b>|\s+)([\s\S]*?)<\/p>/gi;

	const headings = [];
	let match;
	while ((match = qRe.exec(body)) !== null) {
		const num = Number(match[1]);
		if (num < 1 || num > 598) continue;
		headings.push({
			number: num,
			start: match.index,
			end: match.index + match[0].length,
			questionHtml: match[2]
		});
	}

	// Track section headings between Q&As by scanning centered / named headings before each Q&A
	const sectionRe = /<p[^>]*>\s*(?:<font[^>]*>\s*)*(?:<b>\s*)?<a\s+name="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/p>/gi;
	const centeredRe = /<p[^>]*align="center"[^>]*>([\s\S]*?)<\/p>/gi;
	const sectionMarkers = [];

	while ((match = sectionRe.exec(body)) !== null) {
		const label = cleanText(match[2]);
		if (!label || /^(APPENDIX|Part\s+(One|Two|Three|Four)|MOTU)/i.test(label)) continue;
		sectionMarkers.push({ index: match.index, label });
	}
	while ((match = centeredRe.exec(body)) !== null) {
		const label = cleanText(match[1]);
		if (
			!label ||
			/^(PART|SECTION|CHAPTER|ARTICLE)\b/i.test(label) ||
			label.length > 100 ||
			/^\d/.test(label)
		) {
			continue;
		}
		if (!sectionMarkers.some((m) => Math.abs(m.index - match.index) < 120)) {
			sectionMarkers.push({ index: match.index, label });
		}
	}
	sectionMarkers.sort((a, b) => a.index - b.index);

	const qas = [];
	for (let i = 0; i < headings.length; i++) {
		const h = headings[i];
		const nextStart = i + 1 < headings.length ? headings[i + 1].start : body.length;
		const chunk = body.slice(h.end, nextStart);

		// Part
		let part = 1;
		for (const pp of partPositions) {
			if (h.start >= pp.index) part = pp.part;
		}

		// Latest section heading before this Q&A
		let section = `Part ${part}`;
		for (const sm of sectionMarkers) {
			if (sm.index < h.start) section = sm.label;
		}

		// Trim trailing section/chapter headings from this Q&A's answer chunk
		const trimmedChunk = chunk
			.replace(/<p[^>]*align="center"[^>]*>[\s\S]*$/i, '')
			.replace(/<p[^>]*>\s*(?:<font[^>]*>\s*)*(?:<b>\s*)?<a\s+name="[^"]+"[\s\S]*$/i, '');

		// Extract CCC refs from the first <p> block if it looks like CCC paragraph numbers
		let ccc_refs = [];
		let answerHtml = trimmedChunk;
		const firstPMatch = /^\s*<p[^>]*>([\s\S]*?)<\/p>/i.exec(trimmedChunk);
		if (firstPMatch) {
			const candidate = firstPMatch[1];
			const candidatePlain = cleanText(candidate);
			if (isCccRefBlock(candidatePlain)) {
				ccc_refs = parseCccRefs(candidate);
				answerHtml = trimmedChunk.slice(firstPMatch[0].length);
			}
		}

		// Filter out stray non-content heading paragraphs inside answerHtml
		const blocks = [];
		const blockRe = /<(p|blockquote|ul|ol)\b[^>]*>[\s\S]*?<\/\1>/gi;
		let bm;
		while ((bm = blockRe.exec(answerHtml)) !== null) {
			if (bm[1].toLowerCase() === 'p' && isHeadingParagraph(bm[0])) continue;
			blocks.push(bm[0]);
		}

		const question = cleanText(h.questionHtml);
		const answer = cleanText(blocks.length > 0 ? blocks.join('\n\n') : answerHtml, {
			preserveParagraphs: true
		});

		qas.push({
			number: h.number,
			part,
			section,
			question,
			answer,
			ccc_refs,
			source_url: SOURCE_URL
		});
	}

	return qas;
}

function parseAppendixB(html) {
	const marker = 'name="B) FORMULAS OF CATHOLIC DOCTRINE"';
	const startIdx = html.indexOf(marker);
	if (startIdx === -1) {
		throw new Error('Could not locate Appendix B marker in HTML');
	}

	const afterMarker = html.indexOf('</p>', startIdx);
	const endIdx = html.indexOf('</td>', afterMarker);
	const sectionHtml = html.slice(afterMarker + 4, endIdx);

	const paragraphs = [...sectionHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => m[1]);
	const formulas = [];

	let i = 0;
	while (i < paragraphs.length) {
		const pHtml = paragraphs[i];
		const plain = cleanText(pHtml);
		if (!plain) {
			i++;
			continue;
		}

		// Formula title paragraphs are bold and end with ":"
		if (/^\s*<b>[\s\S]*<\/b>\s*$/i.test(pHtml) && plain.endsWith(':')) {
			const title = plain.slice(0, -1).trim();
			const nextHtml = paragraphs[i + 1] ?? '';
			const items = nextHtml
				.split(/<br\s*\/?>/gi)
				.map((line) => cleanText(line).replace(/^\d+\.\s*/, '').trim())
				.filter(Boolean);

			const id = slugifyFormula(title);
			const stage = FORMULA_STAGE_MAP[id];
			if (!stage) {
				throw new Error(`Unmapped Appendix B formula id "${id}" (title: "${title}")`);
			}

			formulas.push({
				id,
				title,
				stage,
				items,
				source_url: SOURCE_URL
			});
			i += 2;
		} else {
			i++;
		}
	}

	return formulas;
}

function validateDataset(dataset) {
	const errors = [];
	const htmlTagRe = /<[a-zA-Z/][^>]*>/;
	const unresolvedEntityRe = /&(?!(?:amp|lt|gt|quot|apos)\b)[a-zA-Z]+;|&#x?[0-9a-fA-F]+;/;

	if (dataset.qas.length !== 598) {
		errors.push(`Expected 598 Q&As, got ${dataset.qas.length}`);
	}

	for (let i = 0; i < dataset.qas.length; i++) {
		const qa = dataset.qas[i];
		const expected = i + 1;
		if (qa.number !== expected) {
			errors.push(`Q&A index ${i}: expected number ${expected}, got ${qa.number}`);
			break;
		}
		if (!qa.question) errors.push(`Q&A #${qa.number}: empty question`);
		if (!qa.answer) errors.push(`Q&A #${qa.number}: empty answer`);
		if (![1, 2, 3, 4].includes(qa.part)) errors.push(`Q&A #${qa.number}: invalid part ${qa.part}`);
		if (!qa.section) errors.push(`Q&A #${qa.number}: empty section`);
		if (htmlTagRe.test(qa.question)) errors.push(`Q&A #${qa.number}: raw HTML in question`);
		if (htmlTagRe.test(qa.answer)) errors.push(`Q&A #${qa.number}: raw HTML in answer`);
		if (htmlTagRe.test(qa.section)) errors.push(`Q&A #${qa.number}: raw HTML in section`);
		if (unresolvedEntityRe.test(qa.question)) {
			errors.push(`Q&A #${qa.number}: unresolved HTML entity in question`);
		}
		if (unresolvedEntityRe.test(qa.answer)) {
			errors.push(`Q&A #${qa.number}: unresolved HTML entity in answer`);
		}
		if (unresolvedEntityRe.test(qa.section)) {
			errors.push(`Q&A #${qa.number}: unresolved HTML entity in section`);
		}
	}

	if (dataset.formulas.length === 0) {
		errors.push('Appendix B formulas array is empty');
	}
	for (const f of dataset.formulas) {
		if (!f.id || !f.title) errors.push(`Invalid formula entry: ${JSON.stringify(f)}`);
		if (!f.items || f.items.length === 0) errors.push(`Formula "${f.id}" has no items`);
		if (htmlTagRe.test(f.title)) errors.push(`Formula "${f.id}": raw HTML in title`);
		for (const item of f.items) {
			if (htmlTagRe.test(item)) errors.push(`Formula "${f.id}": raw HTML in item "${item}"`);
			if (unresolvedEntityRe.test(item)) {
				errors.push(`Formula "${f.id}": unresolved HTML entity in item "${item}"`);
			}
		}
	}

	if (errors.length > 0) {
		throw new Error(`Validation failed:\n- ${errors.join('\n- ')}`);
	}
}

async function main() {
	console.log(`Fetching ${SOURCE_URL} ...`);
	const res = await fetch(SOURCE_URL, {
		headers: {
			'User-Agent': 'TheCommons-CompendiumImporter/1.0'
		}
	});
	if (!res.ok) {
		throw new Error(`HTTP ${res.status} ${res.statusText} fetching ${SOURCE_URL}`);
	}

	const bytes = await res.arrayBuffer();
	const html = new TextDecoder('iso-8859-1').decode(bytes);

	const bodyStart = html.indexOf('Part One');
	const appendixStart = html.indexOf('name="APPENDIX"');
	if (bodyStart === -1 || appendixStart === -1) {
		throw new Error('Could not locate Part One or APPENDIX boundaries');
	}

	const body = html.slice(Math.max(0, bodyStart - 100), appendixStart);
	const qas = parseQAs(body);
	const formulas = parseAppendixB(html);

	const dataset = {
		imported_at: new Date().toISOString(),
		source_url: SOURCE_URL,
		qas,
		formulas
	};

	validateDataset(dataset);

	await mkdir(dirname(OUTPUT_PATH), { recursive: true });
	await writeFile(OUTPUT_PATH, JSON.stringify(dataset, null, 2) + '\n', 'utf8');

	console.log(
		`OK: Wrote ${qas.length} Q&As and ${formulas.length} Appendix B formulas to ${OUTPUT_PATH}`
	);
}

main().catch((err) => {
	console.error(err.message);
	process.exit(1);
});
