# Product Requirements Document (PRD): Catholic Liturgical Tracker & Study Module

## 1. Overview & Objectives

* **Module Name:** Liturgical Companion (`LiturgicalTracker`)
* **Target Host Application:** Personal Life-Management & Productivity Suite (SvelteKit SPA + TypeScript + Tailwind/Flat 2.0 UI + Supabase Flashcard Integration)
* **Problem Statement:** Keeping track of the Catholic liturgical calendar—including shifting liturgical seasons, vestment colors, Sunday/weekday reading cycles, daily Rosary mysteries, saint memorials, and bilingual English/Bangla terminology—requires checking multiple disconnected sources.
* **Core Goal:** Provide a zero-latency, offline-capable daily liturgical tracker and structured study module that computes any date on the General Roman Calendar, displays bilingual (English + Bangla) liturgical context on the main dashboard, and connects directly to the user's spaced-repetition flashcard system.

---

## 2. Scope & Non-Goals

### In Scope

* **Pure Rule-Based Calendar Engine:** Dynamic computation of Easter Sunday (*computus*), all 7 liturgical seasons, movable feasts, Sunday Lectionary cycles (`A`, `B`, `C`), Weekday cycles (`I`, `II`), and liturgical precedence rules for any year.
* **Daily Dashboard Widget:** Compact "Today" card showing season, vestment color, celebration rank, Rosary mystery of the day, and Gospel citation, opening a detailed slide-over/drawer on click.
* **Bilingual Support (English & Bangla):** Native display of traditional Bangla terms (e.g., *আগমনকাল / Agomonkal*, *বড়দিন / Barodin*, *প্রায়শ্চিত্তকাল / Prayaschitto kal*, *দূতের বন্দনা / Dutar Bandana*, *ত্রাতার জয় / Trittar Joy*).
* **Lightweight Static Data Layer:** Local TypeScript/JSON lookup files for General Roman Calendar fixed feasts (`MM-DD`) and Lectionary reading citations (references only, no full Bible text), plus Markdown (`.md`) files for core traditional prayers and season study guides.
* **Two-Mode Dedicated View:**
  1. **Monthly Calendar Grid:** Color-coded monthly view with rank badges and day inspection.
  2. **Interactive Liturgical Tree View:** Start-to-finish expandable hierarchy of the Church year for structured study and memorization.
* **Spaced-Repetition Flashcard Bridge:** One-click export of any saint, season, term, or prayer into the existing Supabase flashcard table.

### Out of Scope

* Storing full-text Scripture chapters or multi-paragraph saint biographies (external search links or citations suffice).
* Regional diocese overrides outside the General Roman Calendar (v1 targets the universal General Roman Calendar).
* Push notification infrastructure (rely on the always-visible Dashboard Widget in v1).

---

## 3. User Stories

| ID | User Story | Acceptance Criteria |
| --- | --- | --- |
| **US-1** | As a user opening my dashboard, I want to immediately see today's liturgical season, vestment color, and celebration so I stay grounded in the Church year. | Widget renders in <50ms using local computation; displays bilingual season/feast title, colored left border matching today's vestment color, Rosary mystery, and Gospel citation. |
| **US-2** | As a user clicking the dashboard widget or a calendar day, I want to view full day details without clutter. | Opens a clean detail panel showing First Reading, Responsorial Psalm, Second Reading (if applicable), Gospel citation (with one-click copy/search), Saint summary, and seasonal prayer. |
| **US-3** | As a user studying the structure of the Church year, I want an expandable start-to-finish tree view of all seasons, major feasts, and cycles. | Tree view displays Advent through Ordinary Time Week 34 with color indicators, Bangla/English labels, reading cycle rules, and embedded Markdown study notes. |
| **US-4** | As a learner memorizing saints, Bangla liturgical terms, and prayers, I want to turn any item into a flashcard in one click. | Clicking "Add to Flashcards" inserts a pre-formatted two-sided card (`Front`: English prompt/date → `Back`: Bangla term, color, and 1-line summary) into the existing flashcard store with optimistic UI feedback. |
| **US-5** | As a user planning ahead, I want to browse a color-coded monthly calendar grid across any month or year. | Monthly grid accurately resolves precedence when fixed saints coincide with Sundays or movable solemnities, showing displaced memorials as secondary badges. |

---

## 4. Functional Requirements

### 4.1 Calendar Computation Engine (`engine.ts`)

* **FR-1 (Easter & Anchor Calculation):** Implement the Gregorian *computus* algorithm to calculate Easter Sunday for any year $Y$, deriving:
  * First Sunday of Advent (Sunday on or after Nov 27).
  * Baptism of the Lord (Sunday after Jan 6; Monday if Epiphany is celebrated on Jan 7/8).
  * Ash Wednesday (`Easter - 46`), Palm Sunday (`Easter - 7`), Holy Thursday (`Easter - 3`), Good Friday (`Easter - 2`), Holy Saturday (`Easter - 1`), Divine Mercy Sunday (`Easter + 7`), Ascension (`Easter + 39`), Pentecost (`Easter + 49`), Trinity Sunday (`Easter + 56`), Corpus Christi (`Easter + 60`), Sacred Heart (`Easter + 68`), Christ the King (`Advent 1 - 7`).
* **FR-2 (Cycle Determination):**
  * Sunday Lectionary Cycle: `Year A` (`liturgicalYear % 3 === 1`), `Year B` (`=== 2`), `Year C` (`=== 0`), advancing on the 1st Sunday of Advent.
  * Weekday Lectionary Cycle: `Year I` (odd calendar years), `Year II` (even calendar years).
* **FR-3 (Rosary Mystery Mapping):** Deterministic weekday mapping: Mon/Sat = Joyful (*আনন্দময়*), Tue/Fri = Sorrowful (*দুঃখময়*), Wed/Sun = Glorious (*মহিমান্বিত*), Thu = Luminous (*আলোকময়*).
* **FR-4 (Precedence Resolution):** Resolve collisions between fixed calendar dates and movable feasts/Sundays using standard Roman Rite rank weights (`Triduum > Solemnity > Sunday of Advent/Lent/Easter > Feast > Ordinary Sunday > Obligatory Memorial > Optional Memorial > Ferial Weekday`).

### 4.2 Static Data & Content Architecture

* **FR-5 (Zero-DB Liturgical Data):** All liturgical definitions reside in version-controlled static files under `src/lib/liturgical/`:
  * `data/seasons.ts`: Metadata for the 7 liturgical seasons (ID, English/Bangla names, hex color tokens, study guide slug).
  * `data/fixed-events.ts`: General Roman Calendar fixed celebrations keyed by `MM-DD` (`rank`, `color`, `title_en`, `title_bn`, `one_liner_en`, `one_liner_bn`, `prayer_slug`).
  * `data/lectionary.ts`: Dictionary mapping liturgical day keys (e.g., `ADVENT_1_SUN_A`, `ORD_12_WED_II`) to citation strings (`first`, `psalm`, `second?`, `gospel`).
  * `content/prayers/*.md`: Markdown files with YAML frontmatter containing full bilingual texts of core traditional prayers (*Our Father*, *Hail Mary*, *Glory Be*, *Angelus / Dutar Bandana*, *Regina Caeli*, *Salve Regina / Trittar Joy*, *Acts of Faith/Hope/Charity/Contrition*, *Morning Offering*).
  * `content/seasons/*.md`: Structured Markdown study notes rendered inside the Tree View.

### 4.3 User Interface & Views

* **FR-6 (Global Left Sidebar Integration):**
  * Hosted under the `(app)` route group (`src/routes/(app)/liturgical/+page.svelte`) so it inherits the persistent left sidebar (`navItems` in `src/routes/(app)/+layout.svelte`), mobile drawer, mini-pin state, and `.content-wrapper` padding.
  * Add a `Liturgical` entry to `navItems` for direct 1-click access from anywhere in the app.
* **FR-7 (Dashboard "Today" Widget):**
  * Flat 2.0 aesthetic: Warm paper surface (`#FFFDFA`), crisp `1px` border, `4px` solid left color accent bar reflecting today's vestment color (`Purple #5B2C6F`, `Green #1E6B52`, `Red #9E2A2B`, `White/Gold #D4AF37`, `Rose #C26D8A`).
  * Top line: Date + Liturgical Week (EN/BN). Primary line: Celebration title + flat rank pill (`Solemnity`, `Feast`, `Memorial`, `Ferial`).
  * Metadata row: Rosary Mystery pill (EN/BN), Gospel citation pill, subtle **"Open Calendar →"** link to `/liturgical`, and click-anywhere trigger to open the Day Detail Drawer.
* **FR-8 (Day Detail Slide-Over Drawer — Zero-Latency):**
  * Triggered immediately on clicking the Dashboard Widget or any cell in the Monthly Calendar (no route navigation roundtrip).
  * **Header:** `4px` vestment color strip, Date + Season/Cycle tag (`Year A • Cycle I`), Celebration title (EN + BN), and close button.
  * **Lectionary Readings:** 3–4 row list (`First Reading`, `Psalm`, `Second Reading` if applicable, `Gospel`), each with a **Copy** button and **Open in Bible** external lookup link.
  * **Saint / Feast Summary:** 1-line English + 1-line Bangla summary, plus a muted *"Commemorated / Displaced"* note if a lesser memorial was superseded.
  * **Linked Prayer:** Collapsible accordion rendering the bilingual Markdown prayer.
  * **Sticky Footer:** **"+ Add to Flashcards"** action (with entity selector if Saint/Season/Prayer all apply) and immediate optimistic *"Saved ✓"* feedback.
* **FR-9 (Dedicated Module Page — `/liturgical`):**
  * Follows the 2-tier header budget (~80–90px max):
    * **Tier 1:** Title (`Liturgical Calendar`) + cycle pill (`Year A • Cycle I`) on the left; **"Today"** jump button and **"+ Add Season/Prayer Card"** quick action on the right.
    * **Tier 2:** Unified single-row toolbar with segmented tabs (`Calendar` | `Study Tree`) on the left, and Month/Year navigator (`< December 2026 >`) or Tree filter (`All` | `Seasons` | `Solemnities` | `Prayers`) on the right.
  * **Tab 1 — Monthly Calendar Grid:** 7-column grid with `1px` borders, day number + `S`/`F`/`M` rank badge, truncated celebration title with `3px` vestment color top border/dot, displaced memorial indicator, and `1.5px` highlight ring on Today.
  * **Tab 2 — Study Tree View (Master-Detail Split):**
    * **Left Pane:** Chronological collapsible tree from **Advent** → **Christmas** → **Ordinary Time (I)** → **Lent** → **Triduum** → **Easter** → **Ordinary Time (II – Week 34)**, showing vestment color dots, EN/BN labels, and duration rules.
    * **Right Pane:** Inline Markdown reader displaying the selected season's study guide or bilingual prayer with a **"+ Add to Flashcards"** button in the pane header (collapses inline/drawer on mobile).
  * **Bilingual Typography & Color Restraint:** English in primary sans (`14px`–`15px`) with Bangla directly beneath/beside (`13px`–`14px`, `line-height: 1.6`). Neutral `#FFFDFA` / `#F7F5F0` surfaces; vestment colors reserved for `3px–4px` accents, dots, and rank badges.

### 4.4 Flashcard Integration (Supabase)

* **FR-10 (One-Click Card Creation):** Map any `FixedEvent`, `SeasonMeta`, or `Prayer` into the existing `flashcards` table schema using optimistic client-side store updates:
  * **Saint/Feast Card:** Front = `title_en` + `MM-DD` + `rank` | Back = `title_bn` + `color` + `one_liner_en` / `one_liner_bn`.
  * **Season/Term Card:** Front = `name_en` + `color` | Back = `name_bn` + `theme_en` / `theme_bn`.
  * **Prayer Card:** Front = `title_en` (`title_bn`) | Back = Bilingual prayer verses.

---

## 5. UI Flow & Navigation

```mermaid
flowchart LR
    LeftNav["Left Sidebar (Liturgical)"] --> Page["/liturgical Page"]
    Dash["Dashboard Today Widget"] -->|Click Card| Drawer["Day Detail Slide-Over Drawer"]
    Dash -->|"Open Calendar →"| Page

    Page --> TabCal["Tab 1: Monthly Calendar Grid"]
    Page --> TabTree["Tab 2: Study Tree View"]

    TabCal -->|Click Any Day Cell| Drawer
    TabCal -->|"Click Today"| TabCal

    Drawer -->|Copy / Lookup| Bible["External Bible Search"]
    Drawer -->|Expand Accordion| PrayerMD["Bilingual Prayer Markdown"]
    Drawer -->|"+ Add to Flashcards"| Flashcard["Flashcard Store (Optimistic Save)"]

    TabTree -->|Select Season / Feast / Prayer| Reader["Right Pane: Study / Prayer Reader"]
    Reader -->|"+ Add to Flashcards"| Flashcard
```

### Primary User Flows
1. **Daily Check-In (Dashboard):** User opens `/home` → views `TodayLiturgicalWidget` (season, vestment color, Rosary mystery, Gospel) → clicks widget → `DayDetailDrawer` slides open in-place → copies Gospel citation or expands daily prayer → closes drawer.
2. **Monthly Planning (`/liturgical` → Calendar):** User clicks **Liturgical** in the left sidebar (or *"Open Calendar →"* on the widget) → lands on Monthly Calendar Grid → navigates months/years → clicks any day cell → inspects displaced memorials or readings in `DayDetailDrawer`.
3. **Structured Study & Flashcard Capture (`/liturgical` → Study Tree):** User switches to **Study Tree** tab → expands a season node in the left tree pane → reads the bilingual study notes/prayer in the right pane → clicks **"+ Add to Flashcards"** → card is immediately added to the spaced-repetition store.

---

## 6. Technical Architecture & File Structure

```text
src/
├── lib/
│   └── liturgical/
│       ├── types.ts                  # LiturgicalDay, FixedEvent, ReadingRef, SeasonMeta
│       ├── engine.ts                 # Computus, season boundaries, cycles, precedence resolver
│       ├── flashcard-adapter.ts      # Maps liturgical entities -> existing Flashcard payload
│       ├── data/
│       │   ├── seasons.ts            # 7 seasons dictionary (EN + BN)
│       │   ├── fixed-events.ts       # ~210 General Roman Calendar entries (MM-DD)
│       │   └── lectionary.ts         # Lectionary citation lookup map
│       └── content/
│           ├── prayers/              # Bilingual .md prayer files (import.meta.glob)
│           └── seasons/              # Bilingual .md season study notes (import.meta.glob)
└── routes/
    └── (app)/
        ├── +layout.svelte            # Add "Liturgical" to left sidebar navItems
        └── liturgical/
            ├── +page.svelte          # 2-tier header + tabbed container (Calendar | Study Tree)
            └── components/
                ├── TodayLiturgicalWidget.svelte
                ├── DayDetailDrawer.svelte
                ├── LiturgicalMonthGrid.svelte
                └── LiturgicalTreeView.svelte
```

---

## 7. Phased Implementation Plan

1. **Phase 1 — Core Engine & Unit Tests (`engine.ts`, `types.ts`):**
   * Build and unit-test (Vitest) the *computus* calculator, season boundary resolver, Sunday/Weekday cycle calculator, Rosary mapper, and precedence engine across leap years and edge-case Easter dates.
2. **Phase 2A — Seasons & Bilingual Markdown Content:**
   * Populate `seasons.ts` (7 seasons), ~15 bilingual `.md` files (`content/prayers/*.md`, `content/seasons/*.md`), and ~20–30 core Solemnities/Feasts so UI phases are unblocked.
3. **Phase 2B — Full Fixed Calendar & Lectionary Data:**
   * Populate the remaining ~210 `fixed-events.ts` entries (in quarterly batches) and `lectionary.ts` citations, with a validation test verifying all `prayer_slug` references and keys.
4. **Phase 3 — Dashboard Widget & Day Detail Drawer:**
   * Integrate `TodayLiturgicalWidget.svelte` onto `/home` and wire up `DayDetailDrawer.svelte` with copyable citations, external Bible lookup links, and collapsible bilingual prayer rendering.
5. **Phase 4 — Left Nav, `/liturgical` Shell & Monthly Calendar Grid:**
   * Register `Liturgical` in `src/routes/(app)/+layout.svelte` (`navItems`), create `src/routes/(app)/liturgical/+page.svelte` (2-tier header + tab switcher), and build `LiturgicalMonthGrid.svelte` wired to `DayDetailDrawer`.
6. **Phase 5 — Study Tree View:**
   * Build `LiturgicalTreeView.svelte` (chronological Advent → Ordinary Time Week 34 expandable tree + right-pane inline Markdown study reader).
7. **Phase 6 — Flashcard Bridge (`flashcard-adapter.ts`):**
   * Wire one-click **"Add to Flashcards"** mutations (Saint, Season, Prayer) into the existing Supabase flashcard store with optimistic UI feedback.
