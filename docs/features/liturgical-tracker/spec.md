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
* **Three-Mode Dedicated View:**
  1. **Monthly Calendar Grid:** Color-coded monthly view with rank badges and day inspection.
  2. **Church Year View:** Chronological hierarchy of one full liturgical year (Advent of Year Y−1 through Ordinary Time Week 34 of Year Y) with each season's study guide and major Solemnities/Feasts.
  3. **Library View:** Categorized bilingual reference reader (`Basics`, `Prayers`, and extensible for future collections like `Apostles`, `Churches`, `Saints`, `Sacraments`).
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
| **US-3** | As a user studying the Church year and Catholic reference topics, I want a chronological Church Year view separate from a categorized Library of terms, prayers, apostles, and churches. | **Church Year** shows Advent through Ordinary Time Week 34 in true liturgical-year order with current-season highlighting; **Library** provides category pills (`Basics`, `Prayers`, extensible to `Apostles`, `Churches`) with an inline bilingual Markdown reader. |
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
  * `content/guides/*.md`: Bilingual reference guides for liturgical basics (Ranks, Vestment Colors, Lectionary Cycles, Rosary Mysteries) rendered under `Library → Basics`.
  * `content/prayers/*.md`: Markdown files with YAML frontmatter containing full bilingual texts of core traditional prayers (*Our Father*, *Hail Mary*, *Glory Be*, *Angelus / Dutar Bandana*, *Regina Caeli*, *Salve Regina / Trittar Joy*, *Acts of Faith/Hope/Charity/Contrition*, *Morning Offering*), rendered under `Library → Prayers`.
  * `content/seasons/*.md`: Structured Markdown study notes rendered inside the **Church Year** view.
  * Extensible Library folders (e.g., `content/apostles/*.md`, `content/churches/*.md`) automatically register as new `Library` categories and can cross-link to calendar dates via optional `feast_date` (`MM-DD`) frontmatter.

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
    * **Tier 1:** Title (`Liturgical Calendar`) + cycle pill (`Year A • Cycle I`) on the left; **"Today"** jump button on the right.
    * **Tier 2:** Unified single-row toolbar with segmented tabs (`Calendar` | `Church Year` | `Library`) on the left, and context-specific controls on the right:
      * On `Calendar`: Month/Year navigator (`< December 2026 >`).
      * On `Church Year`: Liturgical Year navigator (`< 2025–2026 >`).
      * On `Library`: Category pills (`Basics` | `Prayers` | future `Apostles`, `Churches`, etc.).
  * **Tab 1 — Monthly Calendar Grid:** 7-column grid with `1px` borders, day number + `S`/`F`/`M` rank badge, truncated celebration title with `3px` vestment color top border/dot, displaced memorial indicator, and `1.5px` highlight ring on Today.
  * **Tab 2 — Church Year View (Master-Detail Split):**
    * **Left Pane:** Pure chronological timeline for one full liturgical year (Advent of `Y−1` → Christmas `Y−1/Y` → Ordinary Time I → Lent → Triduum → Easter → Ordinary Time II – Week 34 of `Y`), showing vestment color dots, EN/BN labels, exact date spans, current-season badge, and nested Solemnities/Feasts with accurate ranks.
    * **Right Pane:** Inline Markdown reader displaying the selected season's study guide or feast details (+ `Inspect Day` + **"+ Add to Flashcards"**).
  * **Tab 3 — Library View (Master-Detail Split):**
    * **Left Pane:** Flat, scannable bilingual list of entries for the active category (`Basics`, `Prayers`, and future `Apostles`, `Churches`, etc.).
    * **Right Pane:** Inline Markdown reader with optional calendar cross-link (`View on Calendar` when `feast_date` is present) and **"+ Add to Flashcards"** button.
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
    Page --> TabYear["Tab 2: Church Year View"]
    Page --> TabLib["Tab 3: Library View"]

    TabCal -->|Click Any Day Cell| Drawer
    TabCal -->|"Click Today"| TabCal

    Drawer -->|Copy / Lookup| Bible["External Bible Search"]
    Drawer -->|Expand Accordion| PrayerMD["Bilingual Prayer Markdown"]
    Drawer -->|"+ Add to Flashcards"| Flashcard["Flashcard Store (Optimistic Save)"]

    TabYear -->|Select Season / Feast| YearReader["Right Pane: Season / Feast Reader"]
    YearReader -->|Inspect Day| Drawer
    YearReader -->|"+ Add to Flashcards"| Flashcard

    TabLib -->|Select Basics / Prayer / Future Topic| LibReader["Right Pane: Library Reader"]
    LibReader -->|"+ Add to Flashcards"| Flashcard
```

### Primary User Flows
1. **Daily Check-In (Dashboard):** User opens `/home` → views `TodayLiturgicalWidget` (season, vestment color, Rosary mystery, Gospel) → clicks widget → `DayDetailDrawer` slides open in-place → copies Gospel citation or expands daily prayer → closes drawer.
2. **Monthly Planning (`/liturgical` → Calendar):** User clicks **Liturgical** in the left sidebar (or *"Open Calendar →"* on the widget) → lands on Monthly Calendar Grid → navigates months/years → clicks any day cell → inspects displaced memorials or readings in `DayDetailDrawer`.
3. **Church Year Study (`/liturgical` → Church Year):** User switches to **Church Year** tab → views the full liturgical year (`Y−1`–`Y`) starting from the highlighted current season → expands a season to read its bilingual study guide or inspect major Solemnities & Feasts → clicks **"+ Add to Flashcards"**.
4. **Reference & Prayers (`/liturgical` → Library):** User switches to **Library** tab → picks a category pill (`Basics`, `Prayers`, or future `Apostles`, `Churches`) → selects an entry to read in the right pane → clicks **"+ Add to Flashcards"**.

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
│           ├── guides/               # Bilingual .md basics (ranks, colors, cycles, rosary)
│           ├── prayers/              # Bilingual .md prayer files (import.meta.glob)
│           ├── seasons/              # Bilingual .md season study notes (import.meta.glob)
│           ├── apostles/             # (Future) Bilingual .md apostle profiles
│           └── churches/             # (Future) Bilingual .md church guides
└── routes/
    └── (app)/
        ├── +layout.svelte            # Add "Liturgical" to left sidebar navItems
        └── liturgical/
            ├── +page.svelte          # 2-tier header + 3 tabs (Calendar | Church Year | Library)
            └── components/
                ├── TodayLiturgicalWidget.svelte
                ├── DayDetailDrawer.svelte
                ├── LiturgicalMonthGrid.svelte
                ├── ChurchYearView.svelte
                └── LiturgicalLibraryView.svelte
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
6. **Phase 5 — Church Year & Library Views:**
   * Build `ChurchYearView.svelte` (true liturgical-year Advent `Y−1` → Ordinary Time Week 34 `Y` timeline + right-pane reader) and `LiturgicalLibraryView.svelte` (categorized bilingual reference reader extensible for `Basics`, `Prayers`, `Apostles`, `Churches`).
7. **Phase 6 — Flashcard Bridge (`flashcard-adapter.ts`):**
   * Wire one-click **"Add to Flashcards"** mutations (Saint, Season, Prayer) into the existing Supabase flashcard store with optimistic UI feedback.
