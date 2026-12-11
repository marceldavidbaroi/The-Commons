<script lang="ts">
	import { untrack } from 'svelte';
	import { Editor } from '@tiptap/core';
	import StarterKit from '@tiptap/starter-kit';
	import TaskList from '@tiptap/extension-task-list';
	import TaskItem from '@tiptap/extension-task-item';
	import { Table } from '@tiptap/extension-table';
	import { TableRow } from '@tiptap/extension-table-row';
	import { TableHeader } from '@tiptap/extension-table-header';
	import { TableCell } from '@tiptap/extension-table-cell';
	import { htmlToMd, mdToHtml } from '$lib/utils/markdown';
	import MarkdownView from './MarkdownView.svelte';

	type EditorMode = 'rich' | 'markdown' | 'preview';

	interface Props {
		id?: string;
		value: string | null | undefined;
		onChange: (value: string | null) => void;
		placeholder?: string;
		emptyText?: string;
		rows?: number;
		defaultMode?: 'write' | 'preview' | 'auto' | 'rich' | 'markdown';
		ariaLabel?: string;
	}

	let {
		id,
		value,
		onChange,
		placeholder = 'Write here...',
		emptyText = 'Nothing written yet.',
		rows = 5,
		defaultMode = 'rich',
		ariaLabel = 'Rich text editor'
	}: Props = $props();

	let manualMode = $state<EditorMode | null>(null);
	let editorEl = $state<HTMLDivElement | null>(null);
	let editor = $state.raw<Editor | null>(null);
	let lastEmittedMd: string | null = untrack(() => normalizeMd(value));
	let activeTick = $state(0);

	const mode = $derived<EditorMode>(
		manualMode ??
			(defaultMode === 'preview'
				? 'preview'
				: defaultMode === 'markdown'
					? 'markdown'
					: 'rich')
	);

	const minHeightPx = $derived(Math.max(rows * 22, 88));

	function normalizeMd(val: string | null | undefined): string | null {
		if (!val) return null;
		const trimmed = val.trim();
		return trimmed.length > 0 ? val : null;
	}

	function syncEditorFromValue(ed: Editor, nextVal: string | null | undefined) {
		const html = mdToHtml(nextVal);
		ed.commands.setContent(html || '<p></p>', { emitUpdate: false });
		lastEmittedMd = normalizeMd(nextVal);
	}

	$effect(() => {
		const el = editorEl;
		if (!el) return;

		const initialVal = untrack(() => value);
		const initialHtml = mdToHtml(initialVal);

		const ed = new Editor({
			element: el,
			extensions: [
				StarterKit,
				TaskList,
				TaskItem.configure({ nested: true }),
				Table.configure({ resizable: false }),
				TableRow,
				TableHeader,
				TableCell
			],
			content: initialHtml || '<p></p>',
			editorProps: {
				attributes: {
					...(id ? { id } : {}),
					'aria-label': ariaLabel,
					'data-placeholder': placeholder
				}
			},
			onSelectionUpdate: () => {
				activeTick += 1;
			},
			onTransaction: () => {
				activeTick += 1;
			},
			onUpdate: ({ editor: current }) => {
				const md = htmlToMd(current.getHTML()).trim();
				const next = md.length > 0 ? md : null;
				lastEmittedMd = next;
				onChange(next);
			}
		});

		lastEmittedMd = normalizeMd(initialVal);
		editor = ed;

		return () => {
			ed.destroy();
			if (editor === ed) {
				editor = null;
			}
		};
	});

	$effect(() => {
		const ed = editor;
		const current = normalizeMd(value);
		if (!ed || current === lastEmittedMd) return;
		syncEditorFromValue(ed, value);
	});

	function isFormatActive(check: () => boolean): boolean {
		void activeTick;
		return editor ? check() : false;
	}

	function switchMode(nextMode: EditorMode) {
		manualMode = nextMode;
	}
</script>

<div class="md-editor">
	<div class="md-editor-bar">
		<div class="md-editor-tabs" role="tablist" aria-label="Editor mode">
			<button
				type="button"
				role="tab"
				aria-selected={mode === 'rich'}
				class="md-editor-tab {mode === 'rich' ? 'is-active' : ''}"
				onclick={() => switchMode('rich')}
			>
				Rich
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={mode === 'markdown'}
				class="md-editor-tab {mode === 'markdown' ? 'is-active' : ''}"
				onclick={() => switchMode('markdown')}
			>
				Markdown
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={mode === 'preview'}
				class="md-editor-tab {mode === 'preview' ? 'is-active' : ''}"
				onclick={() => switchMode('preview')}
			>
				Preview
			</button>
		</div>

		{#if mode === 'rich'}
			<div class="md-editor-toolbar" role="toolbar" aria-label="Formatting">
				<button
					type="button"
					class="md-tool-btn {isFormatActive(() => editor!.isActive('heading', { level: 2 })) ? 'is-active' : ''}"
					title="Heading (H2)"
					onclick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
				>
					H2
				</button>
				<button
					type="button"
					class="md-tool-btn {isFormatActive(() => editor!.isActive('bold')) ? 'is-active' : ''}"
					title="Bold"
					onclick={() => editor?.chain().focus().toggleBold().run()}
				>
					<strong>B</strong>
				</button>
				<button
					type="button"
					class="md-tool-btn {isFormatActive(() => editor!.isActive('italic')) ? 'is-active' : ''}"
					title="Italic"
					onclick={() => editor?.chain().focus().toggleItalic().run()}
				>
					<em>I</em>
				</button>
				<button
					type="button"
					class="md-tool-btn {isFormatActive(() => editor!.isActive('bulletList')) ? 'is-active' : ''}"
					title="Bullet list"
					onclick={() => editor?.chain().focus().toggleBulletList().run()}
				>
					• List
				</button>
				<button
					type="button"
					class="md-tool-btn {isFormatActive(() => editor!.isActive('taskList')) ? 'is-active' : ''}"
					title="Checklist"
					onclick={() => editor?.chain().focus().toggleTaskList().run()}
				>
					[ ]
				</button>
				<button
					type="button"
					class="md-tool-btn {isFormatActive(() => editor!.isActive('code')) ? 'is-active' : ''}"
					title="Inline code"
					onclick={() => editor?.chain().focus().toggleCode().run()}
				>
					&lt;/&gt;
				</button>
				<button
					type="button"
					class="md-tool-btn {isFormatActive(() => editor!.isActive('codeBlock')) ? 'is-active' : ''}"
					title="Code block"
					onclick={() => editor?.chain().focus().toggleCodeBlock().run()}
				>
					Code
				</button>
				<button
					type="button"
					class="md-tool-btn {isFormatActive(() => editor!.isActive('table')) ? 'is-active' : ''}"
					title="Insert Table"
					onclick={() =>
						editor?.chain().focus().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run()}
				>
					Table
				</button>
			</div>
		{/if}
	</div>

	{#if mode === 'rich'}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="md-editor-rich"
			style="--md-editor-min-height: {minHeightPx}px;"
			onclick={() => {
				if (editor && !editor.isFocused) {
					editor.commands.focus();
				}
			}}
		>
			<div class="tiptap-md-editor" bind:this={editorEl}></div>
		</div>
	{:else if mode === 'markdown'}
		<textarea
			{id}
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

	.md-tool-btn:hover,
	.md-tool-btn.is-active {
		color: var(--text-primary);
		border-color: var(--text-secondary);
		background: var(--bg-secondary, rgba(127, 127, 127, 0.12));
	}

	.md-editor-rich {
		padding: 10px 12px;
		min-height: var(--md-editor-min-height, 110px);
		max-height: 460px;
		overflow-y: auto;
		cursor: text;
	}

	.tiptap-md-editor {
		min-height: calc(var(--md-editor-min-height, 110px) - 20px);
	}

	:global(.tiptap-md-editor .ProseMirror) {
		outline: none;
		min-height: calc(var(--md-editor-min-height, 110px) - 20px);
		color: var(--text-primary);
		font-size: 0.9rem;
		line-height: 1.55;
	}

	:global(
			.tiptap-md-editor
				.ProseMirror
				> p:first-child:last-child:has(> br.ProseMirror-trailingBreak:only-child)::before
		) {
		content: attr(data-placeholder);
		color: var(--text-secondary);
		opacity: 0.45;
		pointer-events: none;
		float: left;
		height: 0;
	}

	:global(.tiptap-md-editor .ProseMirror h1),
	:global(.tiptap-md-editor .ProseMirror h2),
	:global(.tiptap-md-editor .ProseMirror h3) {
		font-weight: 600;
		line-height: 1.3;
		margin: 0.75em 0 0.35em;
	}

	:global(.tiptap-md-editor .ProseMirror h1:first-child),
	:global(.tiptap-md-editor .ProseMirror h2:first-child),
	:global(.tiptap-md-editor .ProseMirror h3:first-child) {
		margin-top: 0;
	}

	:global(.tiptap-md-editor .ProseMirror h2) {
		font-size: 1.15rem;
	}

	:global(.tiptap-md-editor .ProseMirror h3) {
		font-size: 1rem;
	}

	:global(.tiptap-md-editor .ProseMirror p) {
		margin: 0.4em 0;
	}

	:global(.tiptap-md-editor .ProseMirror p:first-child) {
		margin-top: 0;
	}

	:global(.tiptap-md-editor .ProseMirror p:last-child) {
		margin-bottom: 0;
	}

	:global(.tiptap-md-editor .ProseMirror ul),
	:global(.tiptap-md-editor .ProseMirror ol) {
		padding-left: 1.35rem;
		margin: 0.4em 0;
	}

	:global(.tiptap-md-editor .ProseMirror ul[data-type='taskList']) {
		list-style: none;
		padding-left: 0;
	}

	:global(.tiptap-md-editor .ProseMirror ul[data-type='taskList'] li) {
		display: flex;
		align-items: flex-start;
		gap: 0.45rem;
		margin: 0.25em 0;
	}

	:global(.tiptap-md-editor .ProseMirror ul[data-type='taskList'] li > label) {
		margin-top: 0.2em;
		user-select: none;
	}

	:global(.tiptap-md-editor .ProseMirror ul[data-type='taskList'] li > div) {
		flex: 1;
	}

	:global(.tiptap-md-editor .ProseMirror code) {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.84em;
		padding: 0.1em 0.35em;
		border-radius: 4px;
		background: var(--bg-secondary, rgba(127, 127, 127, 0.12));
	}

	:global(.tiptap-md-editor .ProseMirror pre) {
		background-color: var(--bg-secondary, rgba(127, 127, 127, 0.08));
		border: 1px solid var(--border-primary, rgba(127, 127, 127, 0.2));
		border-radius: 6px;
		padding: 0.65rem 0.75rem;
		overflow-x: auto;
		margin: 0.5em 0;
	}

	:global(.tiptap-md-editor .ProseMirror pre code) {
		padding: 0;
		background: transparent;
	}

	:global(.tiptap-md-editor .ProseMirror blockquote) {
		border-left: 3px solid var(--border-primary, rgba(127, 127, 127, 0.35));
		padding-left: 0.75rem;
		margin: 0.5em 0;
		color: var(--text-secondary);
	}

	:global(.tiptap-md-editor .ProseMirror table) {
		border-collapse: collapse;
		width: 100%;
		margin: 0.5em 0;
		font-size: 0.85rem;
	}

	:global(.tiptap-md-editor .ProseMirror th),
	:global(.tiptap-md-editor .ProseMirror td) {
		border: 1px solid var(--border-primary, rgba(127, 127, 127, 0.25));
		padding: 0.35rem 0.55rem;
		text-align: left;
	}

	:global(.tiptap-md-editor .ProseMirror th) {
		background: var(--bg-subtle, rgba(127, 127, 127, 0.08));
		font-weight: 600;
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
