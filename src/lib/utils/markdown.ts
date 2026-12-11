import { marked, type Tokens } from 'marked';
import TurndownService from 'turndown';

export interface MarkdownOptions {
	wikiLinks?: boolean;
}

const LEGACY_HTML_RE = /^\s*<[a-zA-Z!/]/;

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function createTurndown(options?: MarkdownOptions): TurndownService {
	const turndown = new TurndownService({
		headingStyle: 'atx',
		codeBlockStyle: 'fenced',
		bulletListMarker: '-'
	});

	// Preserve TipTap task list checkboxes in Markdown
	turndown.addRule('taskListItem', {
		filter: (node) =>
			node.nodeName === 'LI' && node.getAttribute('data-type') === 'taskItem',
		replacement: (content, node) => {
			const el = node as HTMLElement;
			const checked = el.getAttribute('data-checked') === 'true';
			const clean = content.replace(/^\s+|\s+$/g, '').replace(/\n+/g, '\n  ');
			return `- [${checked ? 'x' : ' '}] ${clean}\n`;
		}
	});

	// Preserve GFM tables in Markdown
	turndown.addRule('gfmTable', {
		filter: 'table',
		replacement: (_content, node) => {
			const table = node as HTMLTableElement;
			const rows = Array.from(table.querySelectorAll('tr'));
			if (rows.length === 0) return '';

			const mdRows = rows.map((tr) => {
				const cells = Array.from(tr.querySelectorAll('th, td')).map((cell) =>
					(cell.textContent ?? '').trim().replace(/\|/g, '\\|').replace(/\n+/g, ' ')
				);
				return `| ${cells.join(' | ')} |`;
			});

			const colCount = rows[0].querySelectorAll('th, td').length;
			const separator = `| ${Array(colCount).fill('---').join(' | ')} |`;
			return `\n${mdRows[0]}\n${separator}\n${mdRows.slice(1).join('\n')}\n\n`;
		}
	});

	if (options?.wikiLinks) {
		// Preserve [[WikiLink]] syntax in Markdown
		turndown.addRule('wikiLink', {
			filter: (node) =>
				node.nodeName === 'SPAN' && node.hasAttribute('data-wiki-target'),
			replacement: (_content, node) => {
				const target = (node as HTMLElement).getAttribute('data-wiki-target') ?? '';
				return `[[${target}]]`;
			}
		});
	}

	return turndown;
}

const defaultTurndown = createTurndown({ wikiLinks: false });
const wikiTurndown = createTurndown({ wikiLinks: true });

const tiptapRenderer = new marked.Renderer();
tiptapRenderer.list = function (token: Tokens.List): string {
	const isTaskList = !token.ordered && token.items.some((item) => item.task);
	let body = '';
	for (const item of token.items) {
		body += this.listitem(item);
	}
	if (isTaskList) {
		return `<ul data-type="taskList">\n${body}</ul>\n`;
	}
	const tag = token.ordered ? 'ol' : 'ul';
	const startAttr = token.ordered && token.start !== 1 ? ` start="${token.start}"` : '';
	return `<${tag}${startAttr}>\n${body}</${tag}>\n`;
};

tiptapRenderer.listitem = function (item: Tokens.ListItem): string {
	if (item.task) {
		const contentTokens = item.tokens.filter((t) => t.type !== 'checkbox');
		const inner = this.parser.parse(contentTokens).trim();
		const wrapped = inner.startsWith('<p>') ? inner : `<p>${inner}</p>`;
		return `<li data-type="taskItem" data-checked="${Boolean(item.checked)}">${wrapped}</li>\n`;
	}
	return `<li>${this.parser.parse(item.tokens)}</li>\n`;
};

const safeReadRenderer = new marked.Renderer();
safeReadRenderer.html = ({ raw }: Tokens.HTML | Tokens.Tag): string => escapeHtml(raw);
safeReadRenderer.link = function ({ href, title, tokens }: Tokens.Link): string {
	const text = this.parser.parseInline(tokens);
	const trimmedHref = (href ?? '').trim();
	if (/^(javascript|vbscript|data):/i.test(trimmedHref)) {
		return text;
	}
	const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
	return `<a href="${escapeHtml(trimmedHref)}"${titleAttr} target="_blank" rel="noopener noreferrer">${text}</a>`;
};
const defaultSafeCode = marked.Renderer.prototype.code;
safeReadRenderer.code = function (token: Tokens.Code): string {
	const lang = (token.lang || '').trim().split(/\s+/)[0]?.toLowerCase();
	if (lang === 'mermaid') {
		return `<div class="mermaid-block"><pre class="mermaid-source"><code>${escapeHtml(token.text)}</code></pre></div>\n`;
	}
	return defaultSafeCode.call(this, token);
};

/**
 * Convert Markdown (GFM) to TipTap-compatible HTML.
 * Passes through legacy HTML payloads untouched so existing records load cleanly.
 */
export function mdToHtml(md: string | null | undefined, options?: MarkdownOptions): string {
	if (!md || !md.trim()) return '';
	if (LEGACY_HTML_RE.test(md)) return md;

	const input = options?.wikiLinks
		? md.replace(
				/\[\[([^\]]+)\]\]/g,
				(_m, target) =>
					`<span data-wiki-target="${String(target).replace(/"/g, '&quot;')}">[[${target}]]</span>`
			)
		: md;

	return marked.parse(input, {
		async: false,
		gfm: true,
		breaks: true,
		renderer: tiptapRenderer
	}) as string;
}

/**
 * Convert TipTap HTML into clean GitHub-Flavored Markdown.
 */
export function htmlToMd(html: string | null | undefined, options?: MarkdownOptions): string {
	if (!html || !html.trim()) return '';
	const service = options?.wikiLinks ? wikiTurndown : defaultTurndown;
	return service.turndown(html);
}

/**
 * Render Markdown (or legacy HTML fallback) safely for read-only views.
 * Raw HTML in Markdown is escaped to prevent XSS from external/API content.
 */
export function renderMarkdown(md: string | null | undefined): string {
	if (!md || !md.trim()) return '';
	try {
		return marked.parse(md, {
			async: false,
			gfm: true,
			breaks: true,
			renderer: safeReadRenderer
		}) as string;
	} catch {
		return escapeHtml(md);
	}
}

/**
 * Convert Markdown or legacy HTML into a compact single-line plain-text preview.
 */
export function markdownToPlainText(raw: string | null | undefined): string {
	if (!raw || !raw.trim()) return '';
	return raw
		.replace(/<[^>]*>/g, ' ')
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/`([^`]+)`/g, '$1')
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/^\s{0,3}#{1,6}\s+/gm, '')
		.replace(/^\s*[-*+]\s+\[[ xX]\]\s+/gm, '')
		.replace(/^\s*[-*+]\s+/gm, '')
		.replace(/^\s*\d+\.\s+/gm, '')
		.replace(/^\s*>\s?/gm, '')
		.replace(/[*_~]+/g, '')
		.replace(/\|/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}
