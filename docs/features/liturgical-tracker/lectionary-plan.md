# Lectionary Full-Year Coverage Plan

> **Goal:** Guarantee that **100% of calendar days in any year** (every weekday, Sunday, and fixed-date Solemnity/Feast/Memorial) resolve valid `ReadingRef` citations (`first`, `psalm`, `second?`, `gospel`) with zero missing-key fallbacks.

### Coverage Guarantee Rules
1. **Roman Catholic Lectionary Source:** All citations must follow the official **Roman Catholic Lectionary for Mass** (*Ordo Lectionum Missae* / General Roman Calendar, including Deuterocanonical books: `Tob`, `Jdt`, `1–2 Macc`, `Wis`, `Sir`, `Bar`).
2. **Catholic Bengali (Bangla) Citations:**
   - All English book abbreviations must match `BIBLE_BOOK_BN` in `src/lib/liturgical/utils.ts` (which uses **Catholic Bengali Bible / CBCB** book names such as `সামসঙ্গীত`, `প্রেরিত চরিত`, `ঐশপ্রকাশ`, `বেন-সিরা`, `প্রজ্ঞা পুস্তক`, `তোবিত`, `যুদিথ`, `মাকাবীয়`, `বারুক`).
   - Verify/audit `BIBLE_BOOK_BN` against Catholic Bengali liturgical usage (CBCB) during Phase 1 & Phase 5 so `formatCitationBangla()` never leaves an unmapped English abbreviation.
3. **Temporal Fallback:** In `engine.ts`, `lectionaryKey = celebration.lectionary_key ?? temporalKey`. Memorials without proper readings automatically use the day's temporal weekday reading (`temporalKey`).
4. **All Temporal Keys Covered:** Every weekday and Sunday key `engine.ts` can generate across Advent, Christmas, Lent, Easter, and Ordinary Time (Cycles A/B/C and I/II) must exist in `LECTIONARY`.
5. **All Fixed Keys Covered:** Every `lectionary_key` defined in `fixed-events-q1.ts`–`q4.ts` must exist in `LECTIONARY`.

---

## File Organization (Modular Split)

To keep each file small, readable, and easy to verify:
- `src/lib/liturgical/data/lectionary.ts` — Core export (`LECTIONARY`), Sundays, Triduum/Octaves, and re-exports merged from the seasonal/ordinary weekday maps.
- `src/lib/liturgical/data/lectionary-seasonal.ts` — Advent, Christmas, Lent, and Easter weekdays.
- `src/lib/liturgical/data/lectionary-ordinary-1.ts` — Ordinary Time Weekdays, Cycle I (Weeks 1–34).
- `src/lib/liturgical/data/lectionary-ordinary-2.ts` — Ordinary Time Weekdays, Cycle II (Weeks 1–34).
- `src/lib/liturgical/data/lectionary-feasts.ts` — Proper readings for fixed-date Solemnities & Feasts.

---

## Step-by-Step Implementation Phases

Each batch is scoped to ~18–36 entries so citations can be added and verified accurately.

### Phase 1 — Seasonal Weekdays (`lectionary-seasonal.ts`)
- [x] **1A. Advent Weekdays (17 entries)**
  - Keys: `ADVENT_1_{MON..SAT}`, `ADVENT_2_{MON..SAT}`, `ADVENT_3_{MON..FRI}`
  - Fields: `first`, `psalm`, `gospel` (`ADVENT_3_SAT` is always Dec 17–23 → `ADVENT_DEC_17`–`ADVENT_DEC_23`).
- [x] **1B. Christmas Weekdays (13 entries, Universal Calendar)**
  - Keys: `CHRISTMAS_12_29`, `CHRISTMAS_12_30`, `CHRISTMAS_12_31`, `CHRISTMAS_01_02`..`CHRISTMAS_01_05`, `CHRISTMAS_01_07`..`CHRISTMAS_01_12`
  - Note: `01_06` is Epiphany in the universal calendar.
- [x] **1C. Lent Weekdays — Part 1: Week 0 & Weeks 1–2 (15 entries)**
  - Keys: `LENT_0_THU`, `LENT_0_FRI`, `LENT_0_SAT`, `LENT_1_{MON..SAT}`, `LENT_2_{MON..SAT}`
- [x] **1D. Lent Weekdays — Part 2: Weeks 3–5 (18 entries)**
  - Keys: `LENT_3_{MON..SAT}`, `LENT_4_{MON..SAT}`, `LENT_5_{MON..SAT}`
- [x] **1E. Easter Weekdays — Part 1: Weeks 2–4 (18 entries)**
  - Keys: `EASTER_2_{MON..SAT}`, `EASTER_3_{MON..SAT}`, `EASTER_4_{MON..SAT}`
- [x] **1F. Easter Weekdays — Part 2: Weeks 5–7 (17 entries)**
  - Keys: `EASTER_5_{MON..SAT}`, `EASTER_6_{MON..WED,FRI,SAT}`, `EASTER_7_{MON..SAT}` (`EASTER_6_THU` is always Ascension).
- [x] **1G. Wire `LECTIONARY_SEASONAL` into `lectionary.ts` & verify**
  - Run `vitest` check that all seasonal weekdays across 2025–2027 resolve.

---

### Phase 2 — Ordinary Time Weekdays: Year I (`lectionary-ordinary-1.ts`)
*(Odd calendar years: 2025, 2027, … — broken into 6-week batches of 36 entries each)*
- [x] **2A. Weeks 1–6 (`ORD_{1..6}_{MON..SAT}_I`):** 36 entries
- [x] **2B. Weeks 7–12 (`ORD_{7..12}_{MON..SAT}_I`):** 36 entries
- [x] **2C. Weeks 13–18 (`ORD_{13..18}_{MON..SAT}_I`):** 36 entries
- [x] **2D. Weeks 19–24 (`ORD_{19..24}_{MON..SAT}_I`):** 36 entries
- [x] **2E. Weeks 25–30 (`ORD_{25..30}_{MON..SAT}_I`):** 36 entries
- [x] **2F. Weeks 31–34 (`ORD_{31..34}_{MON..SAT}_I`):** 24 entries
- [x] **2G. Wire `LECTIONARY_ORDINARY_I` into `lectionary.ts` & verify Year I (2025, 2027)**

---

### Phase 3 — Ordinary Time Weekdays: Year II (`lectionary-ordinary-2.ts`)
*(Even calendar years: 2026, 2028, … — broken into 6-week batches of 36 entries each)*
- [x] **3A. Weeks 1–6 (`ORD_{1..6}_{MON..SAT}_II`):** 36 entries
- [x] **3B. Weeks 7–12 (`ORD_{7..12}_{MON..SAT}_II`):** 36 entries
- [x] **3C. Weeks 13–18 (`ORD_{13..18}_{MON..SAT}_II`):** 36 entries
- [x] **3D. Weeks 19–24 (`ORD_{19..24}_{MON..SAT}_II`):** 36 entries
- [x] **3E. Weeks 25–30 (`ORD_{25..30}_{MON..SAT}_II`):** 36 entries
- [x] **3F. Weeks 31–34 (`ORD_{31..34}_{MON..SAT}_II`):** 24 entries
- [x] **3G. Wire `LECTIONARY_ORDINARY_II` into `lectionary.ts` & verify Year II (2026)**

---

### Phase 4 — Fixed Solemnities & Feasts (`lectionary-feasts.ts` + `fixed-events-q*.ts`)
- [x] **4A. Q1 Fixed Events (`fixed-events-q1.ts`):** Add `lectionary_key` & proper readings for Jan–Mar Solemnities/Feasts (e.g., `PRESENTATION_OF_LORD`, `CHAIR_OF_PETER`, `ST_JOSEPH`, `ANNUNCIATION`, plus `CONVERSION_OF_PAUL` if feast).
- [x] **4B. Q2 Fixed Events (`fixed-events-q2.ts`):** Add `lectionary_key` & proper readings for Apr–Jun Solemnities/Feasts (e.g., `ST_MARK`, `PHILIP_AND_JAMES`, `ST_MATTHIAS`, `VISITATION`, `NATIVITY_JOHN_BAPTIST`, `PETER_AND_PAUL`).
- [x] **4C. Q3 Fixed Events (`fixed-events-q3.ts`):** Add `lectionary_key` & proper readings for Jul–Sep Solemnities/Feasts (e.g., `ST_THOMAS`, `MARY_MAGDALENE`, `ST_JAMES`, `TRANSFIGURATION`, `ST_LAWRENCE`, `ASSUMPTION`, `ST_BARTHOLOMEW`, `NATIVITY_OF_MARY`, `EXALTATION_OF_CROSS`, `ST_MATTHEW`, `ARCHANGELS`).
- [x] **4D. Q4 Fixed Events (`fixed-events-q4.ts`):** Add `lectionary_key` & proper readings for Oct–Dec Solemnities/Feasts (e.g., `ST_LUKE`, `SIMON_AND_JUDE`, `ALL_SAINTS`, `ALL_SOULS`, `LATERAN_BASILICA`, `ST_ANDREW`, `IMMACULATE_CONCEPTION`, `OUR_LADY_OF_GUADALUPE`).
- [x] **4E. Wire `LECTIONARY_FEASTS` into `lectionary.ts` & verify all `lectionary_key` references match.**

---

### Phase 5 — Full-Year Verification & Test Suite
- [x] **5A. Update `src/lib/liturgical/content.test.ts`:**
  - Iterate **every single day** across a full 6-year cycle (e.g., `2025`–`2030`, covering Cycles A/B/C, Weekday Cycles I/II, leap year `2028`, and early/late Easter dates).
  - Assert `day.readings` is defined and `first`, `psalm`, `gospel` are non-empty for **100% of dates (0 missing days)**.
  - Assert every `lectionary_key` defined in `FIXED_EVENTS` exists in `LECTIONARY`.
  - Assert every citation in `LECTIONARY` has a mapped Catholic Bengali book name in `BIBLE_BOOK_BN` (`formatCitationBangla()` produces no raw English book codes).
- [x] **5B. Run tests:** `npx vitest run src/lib/liturgical/` and confirm all tests pass.
- [ ] **5C. UI Spot-Check:** Open `/liturgical` and click weekdays across different seasons in `DayDetailDrawer.svelte` to confirm citations render cleanly with Copy & Bible links and the empty-readings state is never triggered.
