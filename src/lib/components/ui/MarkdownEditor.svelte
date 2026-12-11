<script lang="ts">
	import { tick } from 'svelte';
	import MarkdownView from './MarkdownView.svelte';

	interface Props {
		id?: string;
		value: string | null | undefined;
		onChange: (value: string | null) => void;
		placeholder?: string;
		emptyText?: string;
		rows?: number;
		defaultMode?: 'write' | 'preview' | 'auto';
		ariaLabel?: string;
	}

	let {
		id,
		value,
		onChange,
		placeholder = 'Write in GitHub-Flavored Markdown (## Heading, - [ ] Checklist, ```mermaid)...',
		emptyText = 'Nothing written yet.',
		rows = 5,
		defaultMode = 'auto',
		ariaLabel = 'Markdown editor'
	}: Props = $props();

	let manualMode = $state<'write' | 'preview' | null>(null);
	let textareaEl = $state<HTMLTextAreaElement | null>(null);

	const mode = $derived<'write' | 'preview'>(
		manualMode ??
			(defaultMode === 'auto'
				? value && value.trim().length > 0
					? 'preview'
					: 'write'
				: defaultMode)
	);

	function wrapSelection(before: string, after: string, fallback: string) {
		const el = textareaEl;
		const current = value ?? '';
		if (!el) {
			onChange(current ? `${current}${before}${fallback}${after}` : `${before}${fallback}${after}`);
			return;
		}
		const start = el.selectionStart ?? current.length;
		const end = el.selectionEnd ?? current.length;
		const selected = current.slice(start, end) || fallback;
		const next = current.slice(0, start) + before + selected + after + current.slice(end);
		onChange(next);
		tick().then(() => {
			if (!textareaEl) return;
			textareaEl.focus();
			const selStart = start + before.length;
			textareaEl.setSelectionRange(selStart, selStart + selected.length);
		});
	}

	function insertLinePrefix(prefix: string, fallback: string) {
		const el = textareaEl;
		const current = value ?? '';
		if (!el) {
			onChange(current ? `${current}\n${prefix}${fallback}` : `${prefix}${fallback}`);
			return;
		}
		const start = el.selectionStart ?? current.length;
		const end = el.selectionEnd ?? current.length;
		const lineStart = current.lastIndexOf('\n', start - 1) + 1;
		const selected = current.slice(start, end);
		if (selected) {
			const prefixed = selected
				.split('\n')
				.map((line) => `${prefix}${line}`)
				.join('\n');
			const next = current.slice(0, start) + prefixed + current.slice(end);
			onChange(next);
			tick().then(() => {
				if (!textareaEl) return;
				textareaEl.focus();
				textareaEl.setSelectionRange(start, start + prefixed.length);
			});
			return;
		}
		const needsNewline = start > lineStart && current.slice(lineStart, start).trim().length > 0;
		const insertion = (needsNewline ? '\n' : '') + prefix;
		const insertPos = needsNewline ? start : lineStart;
		const next = current.slice(0, insertPos) + insertion + current.slice(insertPos);
		onChange(next);
		tick().then(() => {
			if (!textareaEl) return;
			textareaEl.focus();
			const cursor = insertPos + insertion.length;
			textareaEl.setSelectionRange(cursor, cursor);
		});
	}

	function insertBlock(snippet: string) {
		const el = textareaEl;
		const current = value ?? '';
		const start = el?.selectionStart ?? current.length;
		const end = el?.selectionEnd ?? current.length;
		const before = current.slice(0, start);
		const after = current.slice(end);
		const prefix = before.length > 0 && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : '';
		const suffix = after.length > 0 && !after.startsWith('\n') ? '\n\n' : '';
		const next = before + prefix + snippet + suffix + after;
		onChange(next);
		tick().then(() => {
			if (!textareaEl) return;
			textareaEl.focus();
			const pos = before.length + prefix.length + snippet.length;
			textareaEl.setSelectionRange(pos, pos);
		});
	}
</script>

<div class="md-editor">
	<div class="md-editor-bar">
		<div class="md-editor-tabs" role="tablist" aria-label="Editor mode">
			<button
				type="button"
				role="tab"
				aria-selected={mode === 'write'}
				class="md-editor-tab {mode === 'write' ? 'is-active' : ''}"
				onclick={() => (manualMode = 'write')}
			>
				Write
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={mode === 'preview'}
				class="md-editor-tab {mode === 'preview' ? 'is-active' : ''}"
				onclick={() => (manualMode = 'preview')}
			>
				Preview
			</button>
		</div>

		{#if mode === 'write'}
			<div class="md-editor-toolbar" role="toolbar" aria-label="Markdown formatting">
				<button
					type="button"
					class="md-tool-btn"
					title="Heading (##)"
					onclick={() => insertLinePrefix('## ', 'Heading')}
				>
					H2
				</button>
				<button
					type="button"
					class="md-tool-btn"
					title="Bold (**text**)"
					onclick={() => wrapSelection('**', '**', 'bold')}
				>
					<strong>B</strong>
				</button>
				<button
					type="button"
					class="md-tool-btn"
					title="Italic (*text*)"
					onclick={() => wrapSelection('*', '*', 'italic')}
				>
					<em>I</em>
				</button>
				<button
					type="button"
					class="md-tool-btn"
					title="Bullet list (- )"
					onclick={() => insertLinePrefix('- ', 'Item')}
				>
					• List
				</button>
				<button
					type="button"
					class="md-tool-btn"
					title="Checklist (- [ ] )"
					onclick={() => insertLinePrefix('- [ ] ', 'Task')}
				>
					[ ]
				</button>
				<button
					type="button"
					class="md-tool-btn"
					title="Inline code (`code`)"
					onclick={() => wrapSelection('`', '`', 'code')}
				>
					&lt;/&gt;
				</button>
				<button
					type="button"
					class="md-tool-btn"
					title="Insert GFM Table"
					onclick={() => insertBlock('| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |')}
				>
					Table
				</button>
				<button
					type="button"
					class="md-tool-btn"
					title="Insert Mermaid Diagram"
					onclick={() =>
						insertBlock('```mermaid\nflowchart TD\n  A[Start] --> B[End]\n```')}
				>
					Mermaid
				</button>
			</div>
		{/if}
	</div>

	{#if mode === 'write'}
		<textarea
			{id}
			bind:this={textareaEl}
			{rows}
			value={value ?? ''}
			oninput={(e) => onChange(e.currentTarget.value || null)}
			{placeholder}
			aria-label={ariaLabel}
			class="md-editor-textarea"
		></textarea>
	{:else}
		<div class="md-editor-preview">
			<MarkdownView content={value} {emptyText} />
		</div>
	{/if}
</div>

<style>
	.md-editor {
		border: 1px solid var(--border-primary, rgba(127, 127, 127, 0.25));
		border-radius: 8px;
		background: var(--bg-primary, transparent);
		overflow: hidden;
	}

	.md-editor-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 6px 10px;
		border-bottom: 1px solid var(--border-primary, rgba(127, 127, 127, 0.2));
		background: var(--bg-subtle, rgba(127, 127, 127, 0.06));
	}

	.md-editor-tabs {
		display: flex;
		gap: 4px;
	}

	.md-editor-tab {
		padding: 3px 10px;
		border-radius: 5px;
		border: 1px solid transparent;
		background: transparent;
		color: var(--text-secondary);
		font-size: 0.78rem;
		font-weight: 500;
		cursor: pointer;
	}

	.md-editor-tab.is-active {
		background: var(--bg-primary, #fff);
		color: var(--text-primary);
		border-color: var(--border-primary, rgba(127, 127, 127, 0.25));
	}

	.md-editor-toolbar {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.md-tool-btn {
		padding: 2px 7px;
		border-radius: 4px;
		border: 1px solid var(--border-primary, rgba(127, 127, 127, 0.2));
		background: var(--bg-primary, transparent);
		color: var(--text-secondary);
		font-size: 0.74rem;
		cursor: pointer;
	}

	.md-tool-btn:hover {
		color: var(--text-primary);
		border-color: var(--text-secondary);
	}

	.md-editor-textarea {
		width: 100%;
		min-height: 110px;
		padding: 10px 12px;
		border: none;
		background: transparent;
		color: var(--text-primary);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.84rem;
		line-height: 1.5;
		resize: vertical;
		box-sizing: border-box;
	}

	.md-editor-textarea:focus {
		outline: none;
	}

	.md-editor-preview {
		padding: 10px 12px;
		min-height: 72px;
	}
</style>
