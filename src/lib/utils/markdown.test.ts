import { describe, expect, it } from 'vitest';
import { htmlToMd, markdownToPlainText, mdToHtml, renderMarkdown } from './markdown';

describe('markdown utility', () => {
	it('converts headings, bold, lists, and code blocks between Markdown and HTML', () => {
		const md = '## Scope\n\n- **Auth** guard\n- API routes\n\n```ts\nconst ok = true;\n```';
		const html = mdToHtml(md);

		expect(html).toContain('<h2>Scope</h2>');
		expect(html).toContain('<strong>Auth</strong>');
		expect(html).toContain('<pre><code class="language-ts">const ok = true;\n</code></pre>');

		const roundTrip = htmlToMd(html);
		expect(roundTrip).toContain('## Scope');
		expect(roundTrip).toContain('-   **Auth** guard');
		expect(roundTrip).toContain('```ts\nconst ok = true;\n```');
	});

	it('converts GFM task lists to TipTap taskList/taskItem HTML and back', () => {
		const md = '- [ ] Write tests\n- [x] Ship fix';
		const html = mdToHtml(md);

		expect(html).toContain('<ul data-type="taskList">');
		expect(html).toContain('<li data-type="taskItem" data-checked="false"><p>Write tests</p></li>');
		expect(html).toContain('<li data-type="taskItem" data-checked="true"><p>Ship fix</p></li>');

		const roundTrip = htmlToMd(html);
		expect(roundTrip.trim()).toBe('- [ ] Write tests\n- [x] Ship fix');
	});

	it('converts GFM pipe tables to HTML and back to Markdown tables', () => {
		const md = '| Name | Status |\n| --- | --- |\n| Auth | Done |';
		const html = mdToHtml(md);

		expect(html).toContain('<table>');
		expect(html).toContain('<th>Name</th>');
		expect(html).toContain('<td>Auth</td>');

		const roundTrip = htmlToMd(html);
		expect(roundTrip).toContain('| Name | Status |');
		expect(roundTrip).toContain('| --- | --- |');
		expect(roundTrip).toContain('| Auth | Done |');
	});

	it('preserves wiki links only when wikiLinks option is enabled', () => {
		const md = 'See [[Architecture]] for details.';
		const html = mdToHtml(md, { wikiLinks: true });
		expect(html).toContain('<span data-wiki-target="Architecture">[[Architecture]]</span>');
		expect(htmlToMd(html, { wikiLinks: true })).toBe('See [[Architecture]] for details.');
	});

	it('passes legacy HTML through mdToHtml without corrupting it, while not misclassifying <= comparisons', () => {
		const legacyHtml = '<p>Existing <strong>HTML</strong> note</p>';
		expect(mdToHtml(legacyHtml)).toBe(legacyHtml);

		const mathMd = '<= 5 items remaining';
		expect(mdToHtml(mathMd)).toContain('<p>&lt;= 5 items remaining</p>');
	});

	it('escapes raw HTML and unsafe links in renderMarkdown', () => {
		const dirty = '# Title\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1))';
		const rendered = renderMarkdown(dirty);

		expect(rendered).toContain('<h1>Title</h1>');
		expect(rendered).not.toContain('<script>');
		expect(rendered).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
		expect(rendered).not.toContain('javascript:');
	});

	it('renders mermaid code blocks into safe mermaid-block placeholders', () => {
		const md = '```mermaid\nflowchart TD\n  A[Start] --> B[End]\n```';
		const rendered = renderMarkdown(md);
		expect(rendered).toContain('<div class="mermaid-block">');
		expect(rendered).toContain('<pre class="mermaid-source"><code>flowchart TD');
	});

	it('strips HTML tags and Markdown syntax in markdownToPlainText', () => {
		expect(markdownToPlainText('## Heading\n- [x] **Done** [link](https://example.com)')).toBe(
			'Heading Done link'
		);
		expect(markdownToPlainText('<p>Legacy <em>HTML</em> note</p>')).toBe('Legacy HTML note');
		expect(markdownToPlainText(null)).toBe('');
	});
});
