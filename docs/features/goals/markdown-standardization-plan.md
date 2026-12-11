# Goals Markdown Standardization Plan

Standardize on **GitHub-Flavored Markdown (GFM)** as the single source of truth across the database, `/api/v1/*`, `.commons/*.json` sync files, and the Goals UI—while keeping TipTap's WYSIWYG editing experience for non-technical users.

---

## Phase 1: Shared Markdown Utility
**Goal:** Eliminate duplication by extracting the `marked` + `TurndownService` conversion logic already used in Notes into a shared utility.

- **Create `src/lib/utils/markdown.ts`:**
  - Export `mdToHtml(md: string, options?: { wikiLinks?: boolean }): string` using `marked` (`gfm: true, breaks: true`).
    - Include a **legacy HTML passthrough** in `mdToHtml` (e.g., `/^\s*<[a-zA-Z!/]/` so expressions like `<= 5` are not misclassified as HTML) so existing HTML notes load cleanly and convert to Markdown on next save.
    - Transform `marked`'s GFM task list output (`<ul><li><input ... type="checkbox"> ...</li></ul>`) into TipTap's expected structure (`<ul data-type="taskList"><li data-type="taskItem" data-checked="true|false">...</li></ul>`) so `- [ ]` / `- [x]` render as interactive TipTap checklists.
  - Export `htmlToMd(html: string, options?: { wikiLinks?: boolean }): string` using `TurndownService` (`headingStyle: 'atx'`, `codeBlockStyle: 'fenced'`, `bulletListMarker: '-'`) with custom rules for:
    - `taskListItem` (`- [ ]` / `- [x]`)
    - `gfmTable` (Markdown pipe tables)
    - `wikiLink` (`[[target]]`, enabled when `wikiLinks: true`)
  - Export `renderMarkdown(md: string): string` for read-only views:
    - Escape raw HTML blocks/tags via a custom `marked` renderer (`html` token escaping) since no external HTML sanitizer (`dompurify`) is installed, preventing XSS from API-supplied Markdown.
  - Export `markdownToPlainText(raw: string | null): string` to strip both HTML tags and Markdown syntax (`#`, `**`, `- [ ]`, links, etc.) for compact one-line UI previews.
- **Refactor `src/lib/components/notes/editor/TipTapNoteEditor.svelte`:**
  - Replace inline `TurndownService` / `marked` setup with imports from `$lib/utils/markdown` (`wikiLinks: true`). (`EditorLine.svelte` can remain separate or be left untouched.)
- **Verification:**
  - Unit tests (Vitest) for `mdToHtml`, `htmlToMd`, `renderMarkdown`, and `markdownToPlainText` (headings, lists, `- [ ]` checklists including TipTap `data-type="taskList"` round-trips, tables, code blocks, XSS escaping, and legacy HTML fallback).

---

## Phase 2: Goals TipTap Drawers (Markdown In / Markdown Out)
**Goal:** Store clean Markdown instead of raw HTML when editing module/milestone/task notes in the Goals UI.

- **Update `src/lib/components/goals/RichNoteDrawer.svelte`:**
  - Update `normalizeInitialContent(raw)` to use `mdToHtml(raw)` (with legacy HTML passthrough).
  - Update `onUpdate` callback to emit `htmlToMd(current.getHTML())` instead of `current.getHTML()`.
  - Update `onChange` prop type/parameter name (`(markdown: string | null) => void`) for clarity.
- **Update callers & note previews:**
  - `src/lib/components/goals/ModuleNoteDrawer.svelte` (update `onChange` prop param name to `markdown`).
  - `src/routes/(app)/goal/[id]/milestone/[milestoneId]/+page.svelte` (update `onChange` param name and replace `stripHtml` with `markdownToPlainText` for `retroPreview`).
  - `src/lib/components/goals/GoalModuleCard.svelte` (replace `stripHtml` with `markdownToPlainText` for `notePreview` and `task.acceptance_note` indicator so Markdown markers don't leak into preview text).
- **Verification:**
  - Open an existing HTML note → renders properly → edit & save → stored value is clean Markdown.
  - Write Markdown via API (`- [ ] item`, `**bold**`, table) → open in `RichNoteDrawer` → renders as rich blocks (including interactive TipTap checkboxes).

---

## Phase 3: Goals Read Views & Task Detail Drawer
**Goal:** Render Markdown cleanly in read-only and task detail views so AI-written and human-written content look consistent.

- **Create shared `src/lib/components/ui/MarkdownView.svelte`:**
  - Lightweight wrapper around `renderMarkdown` with self-contained `.markdown-content` styling (headings, lists, `- [ ]` task checkboxes, tables, code blocks, blockquotes, links) matching the app's theme tokens (`src/lib/components/ui/` is new; `CardViewer.svelte` currently defines its own scoped `.markdown-content` styles).
- **Update `src/lib/components/goals/TaskDetailDrawer.svelte`:**
  - Render `task.resolution_note` with `MarkdownView` instead of raw `white-space: pre-wrap` text.
  - Add a **Preview / Edit** toggle for `task.description` (defaulting to Preview when `task.description` is non-empty, Edit when empty) using `MarkdownView` and the existing `<textarea>` so users can view formatted Markdown checklists/headings/tables and still edit raw Markdown cleanly.
- **Verification:**
  - Tasks created/updated via `/api/v1/tasks` with Markdown `description` and `resolution_note` render formatted lists, code spans, tables, and checklists in `TaskDetailDrawer`.

---

## Phase 4: Public API & `.commons/` Sync Contract
**Goal:** Lock in Markdown as the documented contract for external AI agents and `.commons/` Git history.

- **Update `src/lib/utils/goal-prompts.ts` (and `src/lib/utils/goal-prompts.test.ts`):**
  - Update `buildSetupPrompt` (and `buildTaskAiPrompt` if needed) to instruct external agents to write clean **GitHub-Flavored Markdown (GFM)** (no raw HTML) for long-form fields (`description`, `acceptance_note`, `resolution_note`, `retrospective_note`, module `description`).
- **Update `docs/features/goals/public-api.md`:**
  - Specify **GitHub-Flavored Markdown (GFM)** as the required format for long-form fields (`description`, `acceptance_note`, `resolution_note`, `retrospective_note`, module `description`/notes) in both `/api/v1/*` and `.commons/*.json`.
  - Sync the documented **Setup Prompt** snippet with `buildSetupPrompt`.
- **Optional (Future) Data Migration:**
  - One-off script or lazy migration on edit to convert any legacy HTML rows in `goal_modules` / `milestones` to Markdown if needed before initial `.commons/` export.
