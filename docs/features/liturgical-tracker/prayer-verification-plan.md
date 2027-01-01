# Prayer Verification & Rewrite Plan (EN / BN)

> **Goal:** Verify and rewrite all 31 prayers in `src/lib/liturgical/content/prayers/` against authoritative Catholic **English** books and ***ভক্তিপুষ্প* (*Bhokti Puspo*, ১৪শ সংস্করণ, CBCB)** in **Bangla**.
> **Single Source of Truth:** All UI views (`Prayer Library`, `Today`, `DayDetailDrawer`, `ChurchYearView`, `PrayerInfoButton`) read from `src/lib/liturgical/content/prayers/*.md` via `src/lib/liturgical/content/index.ts`.
> **Current State:** **31 / 31 EN verified (100%)**, **21 / 31 BN verified** (**21 / 31 both verified**). Remaining BN drafts: 10 (9 not in 14th ed. PDF + `magnificat.md` clipped scan ending restored from Luke 1:54–55).

---

## Anti-Drift Rules (Must Follow Every Session)

1. **One sub-phase at a time.** Never rewrite more than one sub-phase (1–4 files) per pass.
2. **Never invent verbatim book text.** Do **not** guess *ভক্তিপুষ্প* wording or mark `status_bn: verified` / `status_en: verified` from memory. Keep `draft` until the exact text from the cited book is provided or confirmed by the user.
3. **Only touch listed files.** In each phase, edit only the files explicitly named in that phase's table plus updating this doc's checkboxes.
4. **Preserve schema & toggle contract:**
   - Do **not** rename `slug`, `category`, or `slot`.
   - Keep exact headings `### English` and `### বাংলা (Bengali)` (required by `splitPrayerBody()` in `src/lib/liturgical/utils.ts`).
   - Keep one line per versicle (`**V.**` / `**প্রঃ**`), response (`**R.**` / `**উঃ**`), and parenthetical cue (`*(Hail Mary...)*` / `*(প্রণাম মারিয়া...)*`).
   - Separate stanzas with a blank line.
5. **Run the exit gate before finishing a phase:**
   - `npx vitest run src/lib/liturgical/content.test.ts`
   - Update checkboxes `[x]` and the Progress Summary at the bottom of this file.

---

## Authoritative Reference Books

### English Books
| Code | Book / Document | Publisher / Edition | Scope |
| --- | --- | --- | --- |
| **CCCC** | *Compendium of the Catechism of the Catholic Church* — Appendix A: Common Prayers | Vatican / LEV (2005) | Core & traditional devotions |
| **RM** | *The Roman Missal* (3rd Typical Ed., ICEL) | ICEL / USCCB (2011) | Creeds & Liturgical Collects *(copyrighted; cite edition)* |
| **LOTH** | *The Liturgy of the Hours* / *Christian Prayer* | ICEL / CBP (1975) | Gospel Canticles, *Te Deum*, *O Antiphons* *(copyrighted; note if PD fallback)* |
| **EI** | *Enchiridion Indulgentiarum* (*Manual of Indulgences*, 4th ed.) | Vatican / USCCB (1999 / 2006) | Indulgenced prayers & Litanies |
| **BB** | *Book of Blessings* | ICEL / Liturgical Press (1989) | *Grace Before and After Meals* |
| **RP** | *Rite of Penance* | ICEL (1974) | *Act of Contrition* |
| **FD** | *Diary: Divine Mercy in My Soul* (St. Faustina Kowalska) | Marian Press | *Chaplet of Divine Mercy* |
| **SAL** | *The Way of the Cross* (St. Alphonsus Liguori, PD) | Traditional Catholic | *Stations of the Cross* |
| **RSVCE** | *Revised Standard Version, Catholic Edition* | Ignatius / Oxford | Scriptural basis for Luke 1–2 canticles |

### Bangla Books
| Code | Book / Document | Publisher | Scope |
| --- | --- | --- | --- |
| **BP** | ***ভক্তিপুষ্প* (*Bhokti Puspo*, ১৪শ সংস্করণ)** | CBCB (Bangladesh) | Primary standard Bangla prayer text |
| **NT-BN** | ***পবিত্র বাইবেল — নতুন নিয়ম*** | CBCB | Gospel canticles when cross-checking Scripture |
| **BP-LIT** | ***রোমীয় খ্রিস্টযাগ পুস্তক* / CBCB প্রার্থনাক্রম** | CBCB | Seasonal liturgical texts if not verbatim in **BP** |

---

## Standard Frontmatter Template
```yaml
---
slug: <keep-existing>
title_en: <Standard English Title>
title_bn: <Exact ভক্তিপুষ্প Heading>
category: <keep-existing>
summary_en: ...
summary_bn: ...
about_en: ...
about_bn: ...
source_en: "<Book Code/Title> (<Edition/Section>)"
source_bn: "ভক্তিপুষ্প (CBCB, ১৪শ সংস্করণ), পৃ. <page>"
status_en: draft   # set to "verified" only when confirmed against source_en
status_bn: draft   # set to "verified" only when confirmed against source_bn
---
```

---

## Execution Protocol (Repeat Per Sub-Phase)
1. **Input:** User provides (or confirms) the exact **EN** and **BN** text + page/section reference for the sub-phase's 1–4 files.
2. **Edit:** Rewrite only those `.md` files using the template above. Fix pronoun register (`তুমি`/`তোমার` vs `আপনি`/`আপনার`), headings, and line breaks.
3. **Flip status:** Change `status_en` / `status_bn` to `verified` only for the language(s) actually verified.
4. **Verify:** Run `npx vitest run src/lib/liturgical/content.test.ts` and visually check both `বাংলা` and `English` toggles in `Prayer Library` / `Today` / `DayDetailDrawer`.
5. **Log:** Mark `[x]` in the phase table and increment the Progress Summary.

---

## Phases

### Phase 0 — `status_en` Metadata & UI Draft Parity (Code Only)
- **Allowed files:**
  - `src/lib/liturgical/content/index.ts` — add `status_en?: 'draft' | 'verified'` to `PrayerDoc` and parse `meta.status_en`.
  - `src/routes/(app)/liturgical/components/LiturgicalLibraryView.svelte` — show `(draft)` for English when `status_en === 'draft'`.
  - `src/routes/(app)/liturgical/components/TodayPrayerPanel.svelte` — show `(draft)` for English when `status_en === 'draft'`.
  - `src/routes/(app)/liturgical/components/PrayerInfoButton.svelte` — show `(draft)` for English when `status_en === 'draft'`.
- **Exit gate:** `npx vitest run src/lib/liturgical/content.test.ts` passes; `svelte-check` shows 0 errors in those 4 files.

---

### Phase 1A — Core Short Prayers (3 files)
- **Books:** **CCCC** (App. A) + **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `our-father.md` | **CCCC** / Matt 6:9–13 | **BP** | verified | verified | Exact `প্রলোভনে পাতিত...` & closing line |
| [x] | `hail-mary.md` | **CCCC** / Luke 1:28, 42 | **BP** | verified | verified | `প্রসাদে পূর্ণা`, `প্রভু তোমার সহায়`, last line order |
| [x] | `glory-be.md` | **CCCC** | **BP** | verified | verified | Exact **BP** title & `আদিতে যেমন ছিল...` |

### Phase 1B — Creeds & Contrition (3 files)
- **Books:** **RM** (2011) + **RP** + **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `apostles-creed.md` | **RM** (2011) / **CCCC** | **BP** | verified | verified | Lock EN to RM 2011 ICEL; exact **BP** wording |
| [x] | `nicene-creed.md` | **RM** (2011) / **CCCC** | **BP** | verified | draft | Lock EN (`consubstantial`); exact **BP** wording |
| [x] | `act-of-contrition.md` | **CCCC** / **RP** | **BP** | verified | verified | Choose & cite one EN form; exact **BP** text |
| [x] | `confiteor.md` | **RM** (2011) | **BP** | verified | verified | Added from **BP** p. 30 (+ `অথবা` form) |

---

### Phase 2A — Priority Marian Fixes (3 files)
- **Books:** **CCCC** (App. A) + **EI** + **LOTH** + **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `angelus.md` | **CCCC** / **EI** | **BP** | verified | verified | **Fix mixed pronouns** (`আপনার` vs `তোমার`) & Collect |
| [x] | `regina-caeli.md` | **CCCC** / **LOTH** | **BP** | verified | verified | Standardize `রাণী` vs `রানি` & Alleluia placement |
| [x] | `salve-regina.md` | **CCCC** | **BP** | verified | verified | **Replace literal calques** (`হেভের`, `অশ্রু-উপত্যকায়`, etc.) |

### Phase 2B — Rosary & Protection Prayers (3 files)
- **Books:** **CCCC** + **EI** + **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `fatima-prayer.md` | Traditional (Rosary) | **BP** | verified | verified | Exact **BP** wording & line breaks |
| [x] | `memorare.md` | **CCCC** / **EI** | **BP** | verified | verified | Exact **BP** title & text |
| [ ] | `st-michael.md` | **EI** / Pope Leo XIII | **BP** | verified | draft | Full EN & **BP** wording |

---

### Phase 3A — Daily Rhythm: Morning, Angel & Meals (3 files)
- **Books:** **CCCC** + **EI** + **BB** + **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `morning-offering.md` | **EI** / Apostleship of Prayer | **BP** | verified | verified | Standard **BP** morning offering |
| [x] | `guardian-angel.md` | **CCCC** | **BP** | verified | verified | **BP** phrasing & rhythm |
| [x] | `grace-before-after-meals.md` | **CCCC** / **BB** | **BP** | verified | verified | Both Before & After Meals sections |

### Phase 3B — Daily Rhythm: Acts & Evening (4 files)
- **Books:** **CCCC** + **EI** + Traditional (St. Alphonsus Liguori / USCCB) + **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `acts-of-faith-hope-charity.md` | **CCCC** | **BP** | verified | verified | All 3 acts individually |
| [ ] | `examination-of-conscience.md` | Traditional / USCCB | **BP** | verified | draft | Numbered **BP** evening steps |
| [ ] | `spiritual-communion.md` | St. Alphonsus Liguori | **BP** | verified | draft | Exact **BP** wording & source note |
| [ ] | `anima-christi.md` | **CCCC** / **EI** | **BP** | verified | draft | Stanza order & **BP** wording |

---

### Phase 4A — Holy Spirit & Divine Mercy (2 files)
- **Books:** **CCCC** + **EI** + **FD** + **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `come-holy-spirit.md` | **CCCC** / **EI** | **BP** | verified | verified | V/R & Collect |
| [ ] | `divine-mercy-chaplet.md` | **FD** (St. Faustina Diary) | **BP** | verified | draft | Eternal Father / Sorrowful Passion / Holy God lines |

### Phase 4B — Gospel Canticles (3 files)
- **Books:** **LOTH** / **RSVCE** (Luke 1–2) + **NT-BN** / **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [ ] | `benedictus.md` | **LOTH** / **RSVCE** (Lk 1:68–79) | **NT-BN** / **BP** | verified | draft | Explicitly cite PD vs ICEL EN translation |
| [ ] | `magnificat.md` | **LOTH** / **RSVCE** (Lk 1:46–55) | **NT-BN** / **BP** | verified | draft | Explicitly cite PD vs ICEL EN translation |
| [ ] | `nunc-dimittis.md` | **LOTH** / **RSVCE** (Lk 2:29–32) | **NT-BN** / **BP** | verified | draft | Explicitly cite PD vs ICEL EN translation |

### Phase 4C — Seasonal Antiphons & Hymn (2 files)
- **Books:** **LOTH** + **EI** + **BP-LIT** / **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `o-antiphons.md` | **LOTH** (Dec 17–23 Vespers) | **BP-LIT** / **BP** | verified | verified | All 7 antiphons, dates & titles |
| [ ] | `te-deum.md` | **LOTH** / **EI** | **BP-LIT** / **BP** | verified | draft | Full verse structure & closing versicles |

---

### Phase 5A — Stations of the Cross (1 file — dedicated pass)
- **Books:** **SAL** (St. Alphonsus Liguori, PD) + **BP**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `stations-of-the-cross.md` | **SAL** (PD) | **BP** | verified | verified | All 14 station titles, V/R & responses |

### Phase 5B — Litanies (3 files)
- **Books:** **EI** (incl. 2020 Loreto additions) + **RM** / **LOTH** + **BP** / **BP-LIT**
| Done | File (`src/lib/liturgical/content/prayers/`) | EN Book | BN Book | EN | BN | Check Focus |
| :---: | --- | --- | --- | :---: | :---: | --- |
| [x] | `litany-of-loreto.md` | **EI** / Vatican (2020) | **BP** | verified | verified | Include 2020 invocations (*Mother of Mercy*, *Hope*, *Solace of Migrants*) |
| [x] | `litany-of-sacred-heart.md` | **EI** / Vatican | **BP** | verified | verified | All invocations & closing Collect |
| [x] | `litany-of-saints.md` | **RM** / **LOTH** | **BP-LIT** / **BP** | verified | verified | Short-form list & standard responses |

---

## Progress Summary
| Phase | Scope | Files | Verified (EN / BN) |
| --- | --- | :---: | :---: |
| Phase 0 | `status_en` metadata & UI draft tags | 4 code files | Done |
| Phase 1A | Core Short Prayers | 3 | 3 / 3 |
| Phase 1B | Creeds & Contrition *(+ `confiteor.md`)* | 4 | 4 / 3 |
| Phase 2A | Priority Marian Fixes | 3 | 3 / 3 |
| Phase 2B | Rosary & Protection | 3 | 3 / 2 |
| Phase 3A | Morning, Angel & Meals | 3 | 3 / 3 |
| Phase 3B | Acts & Evening | 4 | 4 / 1 |
| Phase 4A | Holy Spirit & Divine Mercy | 2 | 2 / 1 |
| Phase 4B | Gospel Canticles | 3 | 3 / 0 |
| Phase 4C | Seasonal Antiphons & Hymn | 2 | 2 / 1 |
| Phase 5A | Stations of the Cross | 1 | 1 / 1 |
| Phase 5B | Litanies | 3 | 3 / 3 |
| **Total** | **Prayers** | **31** | **31 / 21** |

### Remaining Work Checklist
- **BN `draft` (10):** `nicene-creed.md`, `magnificat.md` *(পৃ. ১১৮ clipped closing lines restored from Luke 1:54–55)*, `examination-of-conscience.md`, `spiritual-communion.md`, `anima-christi.md`, `st-michael.md`, `divine-mercy-chaplet.md`, `benedictus.md`, `nunc-dimittis.md`, `te-deum.md`.
- **EN `draft` (0):** All 31 English prayers verified.
