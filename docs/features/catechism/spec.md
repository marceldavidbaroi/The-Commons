# Catechism of the Catholic Church — Guided Learning Spec

> **Status:** Final Draft (v6 — Gap-Audited)  
> **Module:** Faith (`src/routes/(app)/faith/catechism/`)  
> **Language:** English (official text imported strictly from `vatican.va/archive/`)  
> **Primary Sources:**
> - [Compendium of the CCC (English)](https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html) *(verified single HTML file, ~379 KB — 598 Q&As + Appendix A & B)*
> - [Catechism of the Catholic Church (English)](https://www.vatican.va/archive/ENG0015/_INDEX.HTM) *(paragraph references & attribution)*
> - [The Holy Bible (English — Vatican Archive)](https://www.vatican.va/archive/ENG0839/_INDEX.HTM) *(anchor Scripture verses)*

---

## 1. User Goal & Learning Philosophy

Provide a calm, structured way to **understand, retain, and apply** the Catechism inside The Commons—**without flashcards, quizzes, or streak pressure**.

Core principles:
- **Guided over encyclopedic:** Organize into 27 short 5–10 minute thematic lessons instead of dumping 2,865 paragraphs or 598 raw Q&As, while keeping all 598 Q&As searchable.
- **Progressive depth:** Plain-language takeaway first, official *Compendium* Q&A second, concise *Full CCC* synthesis on demand.
- **Connected across the 4 Pillars:** Show how every teaching links *Believe* (Creed), *Worship* (Sacraments), *Live* (Moral Life), and *Pray* (Prayer).
- **Retention without gamification:** Use **Stage Summary** (end-of-stage journal pulling together your own notes + core formulas) and **gentle resurfacing** of past notes so insights aren't forgotten.
- **Low-friction reflection:** Optional, collapsed personal notes and alternating *Pray with this* / *Small Practice* cues—never homework fatigue.
- **Learn in context:** Connect lessons directly to `/faith/daily-prayer` and `/faith/liturgical-year`.

### Pedagogical & Reading Foundations
Bookmarks and checkmarks are quiet bookkeeping; the learning engine maps to learning science and Catholic reading tradition:

| Design Choice | Grounding (Learning Science & Tradition) |
| --- | --- |
| **Stage 0: Orientation** | **Advance Organizers (Ausubel):** Gives a mental map of the 4 Pillars before dense terms arrive. |
| **5–10 min lessons + 3 progressive layers** | **Cognitive Load & Chunking (Sweller):** Controls working-memory load (*Core Idea → Q&A → Go Deeper*). |
| **Optional own-words personal note** | **Generation Effect (Slamecka & Graf):** Restating an idea in your own words builds stronger understanding than passive highlighting. |
| **4-Pillar links (`Where this connects`)** | **Schema Connection + Organic Unity (`CCC 13–18`):** Builds one connected story (*Believe → Worship → Live → Pray*) instead of isolated facts. |
| **End-of-Stage Summary + gentle note resurfacing** | **Low-Friction Retrieval:** Triggers spaced recall naturally without flashcards or quiz stress. |
| **Read → Reflect → Pray With This / Practice** | ***Lectio Divina* rhythm:** Mirrors the traditional monastic way of reading sacred texts—slow understanding meant to be lived. |

---

## 2. User Experience & Learning Flow

### A. Navigation Entry & Hub View (`/faith/catechism`)
- **Sidebar Navigation:** Add `{ path: "/faith/catechism", label: "Catechism" }` under the `Faith` group in `src/routes/(app)/+layout.svelte` (alongside `Liturgical Year`, `Daily Prayer`, `Saints`, `Bible & History`).
- **Layout Pattern:** Matches existing `.faith-subpage` 2-tier layout (no stacked tab bars, no outer module padding—`.content-wrapper` owns page padding):
  - **Tier 1 (`.tier-header`):** `Catechism` title + concise progress tally (`6 / 27 done`), primary CTA `Continue →` (opens the first lesson in the active stage where `status !== 'completed'`; when `27 / 27` are done, CTA becomes `Review Summary`).
  - **Tier 2 (Unified Inline Toolbar):** Single horizontal row containing inline search input, filter pills (`All | Believe | Worship | Live | Pray | Formulas | Saved`), and result count.
- **Body:**
  - **Gentle Resurfacing Line** (optional, single dismissible text line — *not* a card): surfaces a snippet of a personal note older than 7 days (e.g., *"From your notes 2 weeks ago: [snippet]"*) or a matching liturgical-season cue. Hidden if no eligible note exists.
  - **Stage 0: Orientation — "What is the CCC?"** Collapsible 3-step "Start Here" section pinned at the top; auto-collapses once `3 / 3` lessons are completed (manual expand/collapse toggle always available—no extra DB flag needed).
  - **Stages 1–4 (Linear by default, flexible by choice):** Recommended order **Stage 1 → Stage 2 → Stage 3 → Stage 4**, each showing stage title, goal subtitle, completion count (`3 / 7`), and compact lesson rows with status markers:
    - `○` Not started (`not_started`)
    - `◐` Reading (`in_progress`)
    - `✓` Done (`completed`)
    - Subtle bookmark indicator when `is_bookmarked === true`
    - **Never lock** Stages 2–4—beginners can jump straight to Mass or Confession anytime.
  - **`Formulas` Filter View (Appendix B):** Renders inside the same view when `Formulas` is selected (Ten Commandments, Two Precepts of Charity, Precepts of the Church, Seven Sacraments, Works of Mercy, Beatitudes, Gifts of the Holy Spirit, etc.).
  - **Search across all 598 Q&As:** Typing in the toolbar search matches both the **27 lessons** (title + core idea) and the **598 imported *Compendium* Q&As** (by Q&A `#`, question, or answer). Matching Q&As outside the 27 lessons render inline as clean expandable Q&A items so every imported Q&A is reachable.

### B. Beginner Learning Flow (5 Stages, 27 Lessons Total)

**Stage 0 (`orientation`): Orientation — "What is the CCC?"** *(3 lessons, 5–8 min total)*
1. `what-is-the-catechism` — **What is the Catechism?** What it *is* (a unified, reliable summary of Catholic teaching) and what it *is not* (not a Bible replacement, dry rulebook, or memorization test).
2. `four-pillars-one-story` — **The 4 Pillars as One Story:** Believe (Creed) → Celebrate (Sacraments) → Live (Morality) → Talk to God (Prayer).
3. `how-to-use-ccc` — **How to Use It (CCC vs. Compendium vs. Bible):** What `CCC 1–2865` means, why the app starts with *Compendium* Q&As, and how Scripture anchors every teaching.

**Stage 1 (`believe`): Part 1 — Believe (*The Profession of Faith*)** *(7 lessons)*
*Goal: "Who is God, and why does any of this matter?" — starts with human longing, not abstract theology.*
1. `why-we-search-for-god` — **Why We Search for God** (human longing & God reaching out first — `CCC 27`)
2. `how-god-speaks` — **How God Speaks to Us** (Revelation, Scripture, and Tradition — kept simple)
3. `who-god-is` — **Who God Is** (The Trinity — a relationship of love, not a math puzzle)
4. `creation-and-the-fall` — **Creation & The Fall** (why the world is good, and why it's broken)
5. `jesus-christ-incarnation` — **Jesus Christ** (The Incarnation — God becoming human)
6. `paschal-mystery` — **The Paschal Mystery** (death, Resurrection, and what salvation means)
7. `holy-spirit-and-church` — **The Holy Spirit & The Church** (how Jesus stays present today)

**Stage 2 (`worship`): Part 2 — Worship (*The Celebration of the Christian Mystery*)** *(6 lessons)*
*Goal: "What is actually happening when I walk into a Catholic church?"*
1. `what-is-liturgy` — **What is Liturgy?** (God's action first, our response second)
2. `what-is-a-sacrament` — **What is a Sacrament?** (visible signs of invisible grace: water, oil, bread)
3. `sacraments-of-initiation` — **Sacraments of Initiation:** Baptism & Confirmation (entering the family)
4. `eucharist-and-mass` — **The Eucharist & The Mass** (the core of Catholic life & Sunday Mass structure)
5. `sacraments-of-healing` — **Sacraments of Healing:** Confession (Reconciliation) & Anointing of the Sick
6. `sacraments-of-service` — **Sacraments of Service:** Marriage & Holy Orders (vocations)

**Stage 3 (`live`): Part 3 — Live (*Life in Christ*)** *(6 lessons)*
*Goal: "How am I supposed to live?" — always lead with dignity, happiness, and grace **before** commandments.*
1. `made-for-happiness` — **Made for Happiness** (human dignity & the Beatitudes)
2. `freedom-and-conscience` — **Freedom, Conscience & Choices** (what freedom means in Catholic thought)
3. `virtues-and-grace` — **Virtues & Grace** (good habits with God's help, not just willpower)
4. `sin-and-mercy` — **Sin & Mercy** (mortal vs. venial sin, and why mercy is bigger than failure)
5. `commandments-loving-god` — **The Ten Commandments — Loving God** (Commandments 1–3)
6. `commandments-loving-neighbor` — **The Ten Commandments — Loving Neighbor** (Commandments 4–10 + Works of Mercy)

**Stage 4 (`pray`): Part 4 — Pray (*Christian Prayer*)** *(5 lessons)*
*Goal: "How do I actually talk to God every day?"*
1. `what-is-prayer` — **What is Prayer?** (a relationship, not reciting magic words)
2. `ways-to-pray` — **Ways to Pray** (vocal prayer, meditation, contemplation)
3. `battle-of-prayer` — **The Battle of Prayer** (distractions, dryness, feeling unheard)
4. `our-father-part-1` — **The *Our Father* — Part 1** (calling God "Father" & the first 3 petitions)
5. `our-father-part-2` — **The *Our Father* — Part 2** (daily bread, forgiveness, protection from evil)

### C. Layered Lesson Reader (`/faith/catechism/[slug]`)
Flat URLs using unique `lesson_slug` so contextual links never break if a lesson moves between stages.

Single focused reading column (`max-w-[65ch]`) with 3 progressive layers:
1. **Core Idea (30 sec):** 2–4 plain-language sentences explaining what the teaching means and why it matters.
2. **Catechism Text (2–3 min):** Matching English *Compendium* Q&A(s) resolved from `compendium.json`, plus 1–2 anchor Scripture verses resolved from `scripture.json`.
3. **Go Deeper (collapsed toggle):** 2–3 concise synthesis bullets summarizing what the referenced *Full CCC* paragraphs add *without leaving the app*, followed by a small source-attribution link to `vatican.va`.

Below the reading layers (ordered to preserve reading momentum):
- **Reflect & Pray / Apply (low friction):**
  - 1 short reflection question *or* a 1-sentence **"Pray with this"** tie-in (when a behavioral "practice" feels forced).
  - **Collapsed Personal Note trigger:** `"Add a personal note..."` button that expands into a compact textarea. Shows `Saving...` / `Saved` (or `Save failed — Retry` on network error, keeping draft text in memory).
- **Primary Footer Navigation:** `Mark as Done` toggle, `Bookmark` toggle, `← Previous` / `Next →` (on the final lesson of a stage, primary CTA becomes `View Stage Summary →`).
- **Where this connects (subordinate):** Collapsed section or subtle chips *below* the main navigation so cross-pillar links don't trigger mid-stage wiki-walks. Each chip shows a subtle completed/unread dot.

### D. End-of-Stage Summary (`/faith/catechism/summary/[stage]`)
Displayed after finishing the final lesson of any stage (and reachable from the stage header):
- 1-page scannable **Stage Summary** pulling together:
  - The user's own personal notes from that stage (grouped by lesson).
  - The stage's key *Appendix B* formulas & Scripture anchors.
  - A calm link to start the next stage.

### E. Empty, Error & Invalid Route States
- **Unknown `[slug]` or invalid `[stage]`:** Clean inline not-found state with a `← Back to Catechism` link.
- **Empty `Saved` filter:** *"No bookmarked lessons yet. Bookmark any lesson while reading to revisit it here."*
- **Empty search results:** *"No lessons or Compendium Q&As matched your search."* + clear-search button.
- **Empty notes on Stage Summary:** Still renders the stage's core formulas & Scripture anchors, with a gentle note: *"No personal notes recorded in this stage yet."*

### F. Responsive Reading Ergonomics (Phone & PC)
Designed for long, strain-free reading across both mobile phones and desktop monitors:
- **Optimal Line Length:** Constrain lesson reading width to `max-w-[65ch]` (~60–68 characters per line), centered cleanly on PC while filling width naturally on phone (relying on `.content-wrapper` padding, never adding duplicate module outer padding).
- **Comfortable Typography:** Body copy at `16px–17px` (`1rem–1.0625rem`) with generous line-height (`1.7`), clear paragraph spacing, and clear contrast hierarchy between **Question** (semibold) and **Answer** (regular).
- **Touch & Thumb Ergonomics (Phone):** All interactive controls (`Mark as Done`, `Bookmark`, `Previous`, `Next →`, toggles, list rows) maintain at least `44px` tap targets. Footer navigation stacks or aligns cleanly for thumb reach on phones.
- **Toolbar & Overflow Safety:** On narrow phones, the single-row filter pills scroll horizontally (`overflow-x-auto`) rather than wrapping into multiple vertical rows or causing horizontal page overflow.
- **Zero Visual Noise:** Flat surfaces, subtle borders, no `backdrop-blur` or heavy nested cards, ensuring smooth 60–120 FPS scrolling on mobile.

### G. Contextual Links (Integration with Existing Modules)
- **Daily Prayer (`/faith/daily-prayer`):** Optional subtle `"Learn more"` link on matching prayers (e.g., *Our Father* → `our-father-part-1`; *Confiteor* → `sacraments-of-healing`; *Apostles' Creed* → `who-god-is`).
- **Liturgical Year (`/faith/liturgical-year`):** Single subtle link for the active season (Advent → `jesus-christ-incarnation`, Lent → `sin-and-mercy`, Easter → `paschal-mystery`, Pentecost → `holy-spirit-and-church`).

---

## 3. Authoritative Sources & Attribution

| Source | Verified URL | Policy |
| --- | --- | --- |
| ***Compendium of the CCC* (English)** | `https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html` | Single HTML file (~379 KB); imported once into `compendium.json` (598 Q&As + Appendix B formulas) |
| ***Catechism of the Catholic Church* (English)** | `https://www.vatican.va/archive/ENG0015/_INDEX.HTM` | Paragraph references (`CCC #`) summarized in-app; URL used for attribution |
| **The Holy Bible (English — Vatican Archive)** | `https://www.vatican.va/archive/ENG0839/_INDEX.HTM` | Anchor Scripture verses (~30–50 verses) imported once into `scripture.json` |

---

## 4. Architecture & Data Model

### System Architecture (4-Layer SPA)
```text
vatican.va/archive/ (one-time local import script — never fetched live by browser)
        │
        ▼
Static Content Layer (src/lib/liturgical/content/catechism/)
  ├── compendium.json      # 598 English Compendium Q&As + Appendix B formulas
  ├── scripture.json       # Anchor Scripture verses imported from Vatican English Bible
  ├── stages.ts            # Stage 0–4 definitions + lesson ordering + stage formula IDs
  ├── lessons/*.md         # 27 curated beginner lessons (English) referencing compendium_ids
  └── index.ts             # Typed loader, section parser & lookup helpers (pure TS)
        │
        ├────────────────────────────────────────┐
        ▼                                        ▼
View Layer (src/routes/(app)/faith/catechism/)   Store Layer (src/lib/stores/catechism.svelte.ts)
  ├── +page.svelte         # Hub (Stage 0–4)     ◄──► Service Layer (catechism-service.ts)
  ├── [slug]/+page.svelte  # Lesson Reader                    │
  └── summary/[stage]/     # Stage Summary                    ▼
                                                    Supabase PostgreSQL (public.catechism_progress)
```

- **Why static files for *Compendium* content:** `vatican.va` blocks browser CORS and serves legacy ISO-8859-1 HTML. Importing once into `src/lib/liturgical/content/catechism/` gives 0ms render latency, git versioning, and zero DB read cost (matching `prayers/`, `guides/`, `seasons/`). *(If Full CCC / full Bible / Canon Law are added later, store those larger corpora in Supabase with keyset pagination.)*
- **Why split `CompendiumQA` and `CatechismLesson`:** Each lesson pulls official English Q&As by ID (`compendium_ids: [534, 535, 536]`)—no duplicated official text, full search across all 598 Q&As stays possible, and re-running the importer never overwrites curated lesson intros.

### Static Content DTOs (TypeScript)
```ts
// Imported once from vatican.va English Compendium into compendium.json
export interface CompendiumQA {
  number: number;            // 1..598
  part: 1 | 2 | 3 | 4;
  section: string;
  question: string;
  answer: string;
  ccc_refs: string[];        // e.g. ["27", "28-30"]
  source_url: string;
}

export interface CompendiumFormula {
  id: string;                // e.g. "ten-commandments", "seven-sacraments"
  title: string;
  stage: 'believe' | 'worship' | 'live' | 'pray';
  items: string[];
  source_url: string;
}

export interface CompendiumDataset {
  imported_at: string;
  source_url: string;
  qas: CompendiumQA[];       // exact length 598
  formulas: CompendiumFormula[]; // Appendix B
}

// Imported once from vatican.va/archive/ENG0839/_INDEX.HTM into scripture.json
export interface ScriptureVerse {
  ref: string;               // e.g. "Luke 11:1"
  text: string;
  source_url: string;
}

// Curated beginner lesson wrapper (27 markdown files under lessons/)
export interface CatechismLesson {
  slug: string;              // unique flat route key, e.g. "what-is-prayer"
  stage: 'orientation' | 'believe' | 'worship' | 'live' | 'pray';
  order: number;             // order within stage
  title: string;
  compendium_ids: number[];  // references CompendiumQA.number (empty allowed for Stage 0)
  ccc_refs: string[];
  scripture_refs: string[];  // references ScriptureVerse.ref
  related_lessons: string[]; // subordinate 4-pillar links
  related_prayers: string[]; // links to /faith/daily-prayer
  related_seasons: string[]; // links to /faith/liturgical-year
  status: 'draft' | 'verified';
  // Parsed from Markdown ## headings (not YAML):
  core_idea: string;
  go_deeper: string[];       // 2–3 in-app synthesis bullets
  reflection: string;
  pray_or_practice: string;
}
```

### Lesson Markdown Contract (`lessons/<slug>.md`)
Keep YAML frontmatter strictly for **structured metadata** (avoids multiline quote/colon escaping bugs). Put prose inside `##` Markdown body headings.

```markdown
---
slug: what-is-prayer
stage: pray
order: 1
title: What is Prayer?
compendium_ids: [534, 535, 536]
ccc_refs: ["2558-2565"]
scripture_refs: ["Luke 11:1", "Rom 8:26"]
related_lessons: ["eucharist-and-mass", "sin-and-mercy"]
related_prayers: ["our-father"]
related_seasons: ["ordinary-time"]
status: verified
source_url: "https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html"
---

## Core Idea
Plain-language 2–4 sentence explanation.

## Go Deeper
- Concise synthesis bullet 1 (CCC 2558–2561)
- Concise synthesis bullet 2 (CCC 2562–2565)

## Reflection
One gentle reflection question.

## Pray With This
Optional 1-sentence liturgical tie-in (or `## Practice` when a concrete action fits naturally).
```

### User Progress & Notes (Supabase PostgreSQL)
Do **not** store progress or notes in `localStorage`. Add one incremental migration (`supabase/migrations/<timestamp>_catechism_progress.sql`):

```sql
create table public.catechism_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_slug text not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  is_bookmarked boolean not null default false,
  personal_note text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_slug)
);

create or replace function public.set_catechism_progress_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_catechism_progress_updated_at
  before update on public.catechism_progress
  for each row execute function public.set_catechism_progress_updated_at();

alter table public.catechism_progress enable row level security;

create policy "catechism_progress_select_own"
  on public.catechism_progress for select
  using (auth.uid() = user_id);

create policy "catechism_progress_insert_own"
  on public.catechism_progress for insert
  with check (auth.uid() = user_id);

create policy "catechism_progress_update_own"
  on public.catechism_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "catechism_progress_delete_own"
  on public.catechism_progress for delete
  using (auth.uid() = user_id);

create index idx_catechism_progress_user_updated
  on public.catechism_progress (user_id, updated_at desc, id desc);
```

### Runtime Join, Pagination & Mutation Rules
- **Keyset-paginated load (no dropped rows):** Because there are 27 lessons and batch size is strictly `limit(20)` (keyset cursor on `(updated_at desc, id desc)`), `fetchAllProgress()` pages in batches of 20 until a batch returns `< 20` rows (at most 2 tiny requests) and caches the result in `progressMap: Map<lesson_slug, ProgressRow>`. Never use `OFFSET`.
- **Derived UI state:** Progress counts (`3 / 7`), `Continue →` target, resurfacing line, and Stage Summary are `$derived` in memory from `lessons` + `progressMap`.
- **Status transitions:**
  - Bookmarking an unread lesson inserts `status = 'not_started'`, `is_bookmarked = true`.
  - Opening a lesson transitions `not_started` → `in_progress` (leaves `completed` untouched).
  - Clicking **Mark as Done** sets `status = 'completed'`, `completed_at = now()`.
  - Toggling **Mark as Done** off sets `status = 'in_progress'`, `completed_at = null`.
- **Safe autosave:** Personal note autosaves with an **800ms debounce**, shows `Saving...` / `Saved` (or `Save failed — Retry` on error), **flushes on `blur` and before `Next →` / `Previous` navigation**, and uses a single atomic upsert helper in `catechism-service.ts` merging `status`, `is_bookmarked`, and `personal_note`.
- **Explicit columns & zero refetch:** Always `select('id, lesson_slug, status, is_bookmarked, personal_note, completed_at, updated_at')`; update `progressMap` in place from `.select(...).single()` responses.

---

## 5. Route & Layer Matrix

| Layer | Path | Responsibility |
| --- | --- | --- |
| **Navigation** | `src/routes/(app)/+layout.svelte` | Add `Catechism` (`/faith/catechism`) under `Faith` nav group |
| **Routes / Views** | `src/routes/(app)/faith/catechism/+page.svelte` | Hub: resurfacing line, Stage 0–4 list, 598-Q&A search, `Formulas` view |
| | `src/routes/(app)/faith/catechism/[slug]/+page.svelte` | Flat-URL Layered Lesson Reader + collapsed note + subordinate pillar links |
| | `src/routes/(app)/faith/catechism/summary/[stage]/+page.svelte` | End-of-Stage Summary combining user's notes + stage formulas |
| **Components** | `src/routes/(app)/faith/catechism/components/` | `StageList.svelte`, `LessonReader.svelte`, `NoteBox.svelte`, `PillarConnections.svelte`, `FormulasView.svelte`, `ResurfaceLine.svelte` |
| **Store** | `src/lib/stores/catechism.svelte.ts` | Runes state, cache-first `progressMap`, debounced flush & retry orchestration |
| **Service** | `src/lib/services/catechism-service.ts` | Pure async Supabase SDK calls (`fetchProgressPage`, `fetchAllProgress`, `upsertProgress`) |
| **Content Loader** | `src/lib/liturgical/content/catechism/index.ts` | Loads `compendium.json`, `scripture.json`, `stages.ts`, `lessons/*.md`; resolves IDs |
| **Importer Script** | `scripts/import-compendium.mjs` | One-time CLI script to fetch, clean & validate `vatican.va` English Compendium HTML |
| **Tests** | `src/lib/services/catechism-service.test.ts` & `src/lib/liturgical/content/catechism/index.test.ts` | Unit tests for keyset pagination, upsert merging, markdown parsing & dataset integrity |

---

## 6. Implementation Phases

Each phase is self-contained, touches a bounded set of files, and has an explicit exit gate before moving to the next.

### Phase 1 — Vatican Archive Importer & Static Dataset
- **Goal:** Pull and validate the official English *Compendium of the CCC* (598 Q&As + Appendix B formulas) from `vatican.va` into a clean static JSON file.
- **Files:**
  - `scripts/import-compendium.mjs` (new)
  - `src/lib/liturgical/content/catechism/compendium.json` (generated)
- **Deliverables:**
  - Fetch `https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html` (decode ISO-8859-1 / HTML entities cleanly).
  - Parse all 598 Q&As (`number`, `part`, `section`, `question`, `answer`, `ccc_refs`, `source_url`) and Appendix B formulas (`CompendiumFormula[]`).
  - Built-in validation script asserting: `qas.length === 598`, contiguous `1..598`, non-empty `question`/`answer`, zero raw HTML tags, Appendix B populated.
- **Exit Gate:** `node scripts/import-compendium.mjs` exits `0` and outputs valid `compendium.json`.

### Phase 2 — Database Schema, Service & Store
- **Goal:** Persist user progress (`not_started` / `in_progress` / `completed`), bookmarks, and personal notes in Supabase with RLS, keyset pagination, and zero-refetch store mutations.
- **Files:**
  - `supabase/migrations/<timestamp>_catechism_progress.sql` (new)
  - `src/lib/types/database.types.ts` (regenerated)
  - `src/lib/services/catechism-service.ts` (new)
  - `src/lib/services/catechism-service.test.ts` (new)
  - `src/lib/stores/catechism.svelte.ts` (new)
- **Deliverables:**
  - Incremental migration with `catechism_progress` table, `BEFORE UPDATE` `updated_at` trigger, 4 RLS policies, and `(user_id, updated_at desc, id desc)` index.
  - Service functions: `fetchProgressPage` (`limit(20)` keyset cursor), `fetchAllProgress` (loops pages so all 27 rows load), and atomic `upsertProgress` with explicit column selection.
  - Runes store (`catechismStore`) with `progressMap`, status transition helpers (`markOpened`, `toggleCompleted`, `toggleBookmark`), and 800ms debounced note autosave with flush & retry state.
- **Exit Gate:** Migration applies cleanly; `npx vitest run src/lib/services/catechism-service.test.ts` passes; `svelte-check` reports 0 errors in new files.

### Phase 3 — Content Loader, Stage 0 + Stage 1 Lessons & Anchor Scripture
- **Goal:** Build the typed content loader and author the first 10 beginner lessons (**Stage 0: 3 Orientation** + **Stage 1: 7 Believe**) so the app is immediately usable end-to-end.
- **Files:**
  - `src/lib/liturgical/content/catechism/stages.ts` (new)
  - `src/lib/liturgical/content/catechism/scripture.json` (new — anchor verses from `vatican.va/archive/ENG0839/_INDEX.HTM`)
  - `src/lib/liturgical/content/catechism/lessons/*.md` (10 files: Stage 0 + Stage 1)
  - `src/lib/liturgical/content/catechism/index.ts` (new)
  - `src/lib/liturgical/content/catechism/index.test.ts` (new)
- **Deliverables:**
  - Typed `stages.ts` metadata for all 5 stages (Stage 0–4) + stage-to-formula mappings.
  - Markdown parser extracting metadata frontmatter + `## Core Idea`, `## Go Deeper`, `## Reflection`, `## Pray With This` / `## Practice`.
  - Lookup helpers: `getLesson(slug)`, `getStageLessons(stage)`, `resolveCompendiumQAs(ids)`, `searchCatechism(query)` (searches lessons + all 598 Q&As).
- **Exit Gate:** `npx vitest run src/lib/liturgical/content/catechism/index.test.ts` verifies all 10 lessons resolve valid `compendium_ids`, `scripture_refs`, and non-empty sections.

### Phase 4 — Hub Page, Navigation & Formulas View
- **Goal:** Ship `/faith/catechism` with sidebar navigation, Stage 0–4 overview, completion markers, Appendix B `Formulas` view, and full 598-Q&A search.
- **Files:**
  - `src/routes/(app)/+layout.svelte` (add `Catechism` under `Faith` nav)
  - `src/routes/(app)/faith/catechism/+page.svelte` (new)
  - `src/routes/(app)/faith/catechism/components/StageList.svelte` (new)
  - `src/routes/(app)/faith/catechism/components/FormulasView.svelte` (new)
- **Deliverables:**
  - 2-tier `.faith-subpage` layout (`Catechism` + progress tally + `Continue →` CTA; single inline toolbar with search + `All | Believe | Worship | Live | Pray | Formulas | Saved`).
  - Auto-collapsing Stage 0 once `3 / 3` done + manual toggle; Stages 1–4 unlocked with `○` / `◐` / `✓` + bookmark markers.
  - Inline expandable Q&A search results for matches across all 598 Q&As; empty states for `Saved` and search.
- **Exit Gate:** `svelte-check` passes; verified on mobile (~390px) and desktop viewports with zero horizontal overflow and `>= 44px` tap targets.

### Phase 5 — Layered Lesson Reader & Stage Summary
- **Goal:** Ship the comfortable reading view (`/faith/catechism/[slug]`) and End-of-Stage Summary (`/faith/catechism/summary/[stage]`).
- **Files:**
  - `src/routes/(app)/faith/catechism/[slug]/+page.svelte` (new)
  - `src/routes/(app)/faith/catechism/summary/[stage]/+page.svelte` (new)
  - `src/routes/(app)/faith/catechism/components/LessonReader.svelte` (new)
  - `src/routes/(app)/faith/catechism/components/NoteBox.svelte` (new)
  - `src/routes/(app)/faith/catechism/components/PillarConnections.svelte` (new)
- **Deliverables:**
  - `max-w-[65ch]` reading column (`16–17px`, `1.7` line-height) with 3 layers: Core Idea → Compendium Q&A + Scripture → collapsed Go Deeper (`vatican.va` attribution).
  - Collapsed `"Add a personal note..."` trigger with debounced autosave, `Saving...`/`Saved`/`Retry` states, and flush on blur & before `Previous`/`Next →` navigation.
  - `Mark as Done` (including toggle-off → `in_progress`), `Bookmark`, `← Previous` / `Next →` / `View Stage Summary →`, subordinated `Where this connects` chips, and not-found fallbacks.
  - Stage Summary page collecting the user's personal notes + stage formulas + Scripture anchors.
- **Exit Gate:** End-to-end test on phone & PC: open lesson (`in_progress`), type note & hit `Next →` (note persists without race), mark done (`✓` reflects on Hub without reload), view Stage Summary.

### Phase 6 — Stages 2–4 Content, Resurfacing & Contextual Links
- **Goal:** Complete the remaining 17 beginner lessons, add gentle note resurfacing on the Hub, and connect Catechism lessons into existing Faith pages.
- **Files:**
  - `src/lib/liturgical/content/catechism/lessons/*.md` (17 new files: Stage 2 Worship × 6, Stage 3 Live × 6, Stage 4 Pray × 5)
  - `src/lib/liturgical/content/catechism/scripture.json` (add remaining anchor verses from Vatican Bible)
  - `src/routes/(app)/faith/catechism/components/ResurfaceLine.svelte` (new)
  - `src/routes/(app)/faith/catechism/+page.svelte` (mount `ResurfaceLine`)
  - `src/routes/(app)/faith/daily-prayer/+page.svelte` (or prayer detail component — subtle `"Learn more"` link)
  - `src/routes/(app)/faith/liturgical-year/+page.svelte` (subtle seasonal lesson link)
- **Deliverables:**
  - All 27 lessons verified against `compendium.json` and `scripture.json`.
  - Single dismissible resurfacing line on Hub for notes older than 7 days.
  - Non-intrusive contextual deep-links from Daily Prayer and Liturgical Year directly to `/faith/catechism/[slug]`.
- **Exit Gate:** All Vitest suites pass (`content` + `service`), `svelte-check` clean, all 27 lessons reachable and completable.

---

## 7. Acceptance Criteria & Invariants

- **No flashcards, quizzes, or streak gamification** inside `/faith/catechism`.
- **Single flat lesson route:** `/faith/catechism/[slug]` and `/faith/catechism/summary/[stage]` used consistently everywhere, with clean not-found states.
- **Max 2 header tiers & no blur effects:** Matches `.faith-subpage` pattern; `Formulas` lives inside the single inline toolbar (never a stacked second tab bar).
- **Complete keyset pagination:** `fetchAllProgress()` uses keyset cursor `(updated_at desc, id desc)` in batches of `limit(20)` so all 27 lessons load without ever truncating at 20 or using `OFFSET`.
- **Accurate timestamps & status:** `updated_at` maintained by Postgres `BEFORE UPDATE` trigger; bookmarking an unread lesson keeps `status = 'not_started'`; un-completing resets `status = 'in_progress'` and `completed_at = null`.
- **Safe note persistence:** Debounced autosave flushes on `blur` and before route navigation with atomic upserts and inline retry on failure; zero-refetch in-place store updates; no `localStorage`.
- **RLS isolation & query discipline:** `auth.uid() = user_id` on all 4 policies; explicit column lists only (`select('*')` prohibited).
- **Phone & PC reading comfort:** `max-w-[65ch]` reading column, `16–17px` body copy with `1.7` line-height, `>= 44px` mobile touch targets, horizontally scrollable filter pills on narrow viewports, zero horizontal page overflow.
- **English Vatican Archive integrity:** Importer validates exact 598 Q&As + Appendix B from `vatican.va`; anchor Scripture verses come from `vatican.va/archive/ENG0839/_INDEX.HTM`; *Go Deeper* provides in-app synthesis with `vatican.va` as attribution only.
