# Prayer Text Sync & Source Citation Plan (EN / BN)

> **Goal:** Align and cite every prayer in `src/lib/liturgical/content/prayers/` (30 files) against standard Roman Catholic **English** sources and ***Bhokti Puspo* (*ভক্তিপুষ্প*, CBCB)** in **Bangla**, phase by phase.

---

## Standard Sources

### English Reference Sources (`source_en`)
1. **Compendium of the CCC (Appendix: Common Prayers)** — Vatican official reference for traditional Catholic prayers (*Our Father, Hail Mary, Glory Be, Angelus, Regina Caeli, Salve Regina, Memorare, Acts of Faith/Hope/Charity, Guardian Angel, etc.*).
2. **Roman Missal (3rd Ed., 2011 — ICEL)** — Official Mass wording (*Nicene Creed, Apostles’ Creed, Collects*). *(Note: copyrighted; cite edition and prefer public-domain/user-verified wording where needed.)*
3. **Liturgy of the Hours / Christian Prayer (ICEL)** — Official Divine Office reference (*Benedictus, Magnificat, Nunc Dimittis, Te Deum, O Antiphons*). *(Note: copyrighted; link externally or use public-domain translation and note it.)*
4. **Traditional Catholic / Manual of Indulgences (*Enchiridion Indulgentiarum*)** — Devotional prayers (*Fatima Prayer, St. Michael, Divine Mercy Chaplet, Anima Christi, Stations of the Cross, Litanies, Morning Offering, Grace Before/After Meals*).

### Bangla Reference Sources (`source_bn`)
1. ***ভক্তিপুষ্প* (*Bhokti Puspo*, CBCB)** — Standard Catholic prayer book in Bangladesh.
2. **পবিত্র বাইবেল — নতুন নিয়ম (CBCB)** — For Scripture canticles (*Benedictus, Magnificat, Nunc Dimittis*) when not printed verbatim in *ভক্তিপুষ্প*.

### Frontmatter Citation Fields (To Add Per Phase)
Add these optional metadata fields to each prayer `.md` file so the UI can show clean source attribution and a separate explanation popover:
```yaml
source_en: Compendium of the CCC (Common Prayers)
source_bn: ভক্তিপুষ্প (CBCB)
about_en: Concise explanation of origin, meaning, significance, and when/why it is prayed.
about_bn: প্রার্থনার উৎপত্তি, অর্থ, তাৎপর্য এবং কখন/কেন এটি পাঠ করা হয় তার সংক্ষিপ্ত ব্যাখ্যা।
```
*(Until verified verbatim against the printed book, note `status_bn: draft` or `status_bn: verified` as each phase is completed.)*

### Explanation Sources (`about_en` / `about_bn`)
- **Catechism of the Catholic Church (CCC) & Compendium** — Official meaning and teaching for core prayers (*Our Father, Hail Mary, Glory Be, Creeds, Contrition, Guardian Angel*).
- **General Instruction of the Liturgy of the Hours (GILH) & Scripture** — Liturgical role and biblical context for *Benedictus* (Luke 1), *Magnificat* (Luke 1), *Nunc Dimittis* (Luke 2), *Te Deum*, and *O Antiphons*.
- **Vatican / USCCB / *Enchiridion Indulgentiarum* notes** — Historical origin and devotion context for *Angelus, Regina Caeli, Salve Regina, Memorare, Divine Mercy Chaplet, Anima Christi, St. Michael, Stations of the Cross,* and Litanies.
- ***ভক্তিপুষ্প* (CBCB)** — Bangladeshi Catholic context and terminology (draft until verified against the printed book).

### Info (`i`) Button & Floating Menu Spec
- Place a compact **`i` button** on each prayer item in **both** `DayDetailDrawer` and the `/faith/daily-prayer` browser page.
- Clicking `i` opens a **floating popover/menu** (solid background, subtle border and shadow — no `backdrop-blur`) showing the prayer's **significance, origin, meaning, and when/why to pray it**, plus its source citation.
- **Defaults to Bangla (`bn`)** with an inline **`বাংলা | English`** toggle inside the popover.
- Accessible with `aria-label`, `aria-expanded`, click-outside close, and `Escape` close.
- Keeps the main prayer reading area clean and uncluttered.

---

## Prayer Formatting & Line-Break Standard

Follow these rules in every `.md` file so the `DayDetailDrawer` language toggle and prayer typography render cleanly (single line breaks are preserved via `breaks: true` in `renderLiturgicalMarkdown()`):

1. **Exact Language Headings (required for the `বাংলা | English` toggle):**
   - `### English`
   - `### বাংলা (Bengali)`
2. **One Prompt / Line Per Beat:**
   - Place every versicle (`**V.**` / `**প্রঃ**`) and response (`**R.**` / `**উঃ**`) on its own line.
   - Place parenthetical instructions (`*(Hail Mary...)*` / `*(প্রণাম মারিয়া...)*`) on their own line beneath the response.
   - Separate prayer stanzas, versicle-response pairs, and closing prayers (`**Let us pray:**` / `**আসুন প্রার্থনা করি:**`) with a blank line (`1rem` gap in UI).
3. **Structured Lists & Lead-Ins:**
   - Use Markdown ordered lists for step-by-step prayers (e.g., Examination of Conscience), never run-on sentences.
   - Put label lead-ins (e.g., `**On each large bead (5 times):**` / `**প্রতিটি বড় দানায় (৫ বার):**`) on their own line before the prayer text.
4. **Drawer Display Defaults:**
   - `DayDetailDrawer` defaults to Bangla (`prayerLang=bn`) with a separate `বাংলা | English` toggle and enlarged reading font (`17px` / `line-height: 1.9` for Bangla, `16px` / `line-height: 1.75` for English).
   - Drawer state (`drawerTab`, `prayerLang`, `prayerSlot`) persists in the URL.

Example stanza (`angelus.md`):
```markdown
**প্রঃ** প্রভুর দূত মারিয়ার নিকট সংবাদ আনলেন।
**উঃ** এবং তিনি পবিত্র আত্মার শক্তির দ্বারা গর্ভবতী হলেন।
*(প্রণাম মারিয়া...)*

**প্রঃ** দেখুন, আমি প্রভুর দাসী।
**উঃ** আপনার কথামতোই আমার প্রতি ঘটুক।
*(প্রণাম মারিয়া...)*
```

---

## Known Title Issues to Clean Up
- `salve-regina.md` — currently `ত্রাতার জয় (Trittar Joy)` (replace with exact *ভক্তিপুষ্প* heading, e.g. *প্রণাম রাণী*).
- `angelus.md` — currently `দূতের বন্দনা (Dutar Bandana)` (remove English transliteration from title).
- `regina-caeli.md` — check `রাণী` vs `রানি` spelling consistency with *ভক্তিপুষ্প*.
- `glory-be.md` — currently `ত্রিত্বের বন্দনা (পিতার ও পুত্রের)` (verify exact *ভক্তিপুষ্প* heading).

---

## Phase 1 — Core Daily Prayers (6)

| Done | Slug | English Title | Bangla Title (`title_bn`) | `source_en` | `source_bn` |
| :---: | --- | --- | --- | --- | --- |
| [x] | `our-father` | The Lord’s Prayer (Our Father) | প্রভুর প্রার্থনা (স্বর্গস্থ পিতা) | Compendium of the CCC (Common Prayers) | ভক্তিপুষ্প (CBCB) |
| [x] | `hail-mary` | Hail Mary | প্রণাম মারিয়া | Compendium of the CCC (Common Prayers) | ভক্তিপুষ্প (CBCB) |
| [x] | `glory-be` | Glory Be (Doxology) | ত্রিত্বের বন্দনা (পিতার ও পুত্রের) | Compendium of the CCC (Common Prayers) | ভক্তিপুষ্প (CBCB) |
| [x] | `apostles-creed` | Apostles’ Creed | প্রেরিতদের বিশ্বাস-বচন | Roman Missal (2011) / Compendium of the CCC | ভক্তিপুষ্প (CBCB) |
| [x] | `nicene-creed` | Nicene Creed | নিসীয় বিশ্বাস-বচন | Roman Missal (2011) / Compendium of the CCC | ভক্তিপুষ্প (CBCB) |
| [x] | `act-of-contrition` | Act of Contrition | অনুতাপের প্রার্থনা | Compendium of the CCC / Rite of Penance | ভক্তিপুষ্প (CBCB) |

## Phase 2 — Daily Rhythm & Everyday Prayers (7)

| Done | Slug | English Title | Bangla Title (`title_bn`) | `source_en` | `source_bn` |
| :---: | --- | --- | --- | --- | --- |
| [x] | `morning-offering` | Morning Offering | প্রভাতী উৎসর্গ | Traditional Catholic / Manual of Indulgences | ভক্তিপুষ্প (CBCB) |
| [x] | `guardian-angel` | Prayer to My Guardian Angel | রক্ষক দূতের প্রার্থনা | Compendium of the CCC (Common Prayers) | ভক্তিপুষ্প (CBCB) |
| [x] | `grace-before-after-meals` | Grace Before and After Meals | খাবারের আগে ও পরের প্রার্থনা | Compendium of the CCC / Book of Blessings | ভক্তিপুষ্প (CBCB) |
| [x] | `acts-of-faith-hope-charity` | Acts of Faith, Hope, and Charity | বিশ্বাস, আশা ও ভালোবাসার স্তব | Compendium of the CCC (Common Prayers) | ভক্তিপুষ্প (CBCB) |
| [x] | `examination-of-conscience` | Evening Examination of Conscience | সান্ধ্য আত্মপরীক্ষা | Traditional Catholic / USCCB | ভক্তিপুষ্প (CBCB) |
| [x] | `spiritual-communion` | Act of Spiritual Communion | আধ্যাত্মিক খ্রিস্টপ্রসাদ গ্রহণ | Traditional Catholic (St. Alphonsus Liguori) | ভক্তিপুষ্প (CBCB) |
| [x] | `anima-christi` | Anima Christi (Soul of Christ) | খ্রিস্টের আত্মা (আনিমা খ্রিস্তি) | Compendium of the CCC / Manual of Indulgences | ভক্তিপুষ্প (CBCB) |

## Phase 3 — Marian & Rosary Prayers (6)

| Done | Slug | English Title | Bangla Title (`title_bn`) | `source_en` | `source_bn` |
| :---: | --- | --- | --- | --- | --- |
| [ ] | `angelus` | The Angelus | দূতের বন্দনা (Dutar Bandana) | Compendium of the CCC / Manual of Indulgences | ভক্তিপুষ্প (CBCB) |
| [ ] | `regina-caeli` | Regina Caeli (Queen of Heaven) | স্বর্গের রাণী (রেজিনা চেলি) | Compendium of the CCC / Liturgy of the Hours | ভক্তিপুষ্প (CBCB) |
| [ ] | `salve-regina` | Salve Regina (Hail, Holy Queen) | ত্রাতার জয় (Trittar Joy) | Compendium of the CCC (Common Prayers) | ভক্তিপুষ্প (CBCB) |
| [ ] | `fatima-prayer` | Fatima Prayer (O My Jesus) | ফাতিমা প্রার্থনা (হে আমার যিশু) | Traditional Catholic (Rosary) | ভক্তিপুষ্প (CBCB) |
| [ ] | `memorare` | The Memorare | স্মরণ করো (মেমোরারে) | Compendium of the CCC / Manual of Indulgences | ভক্তিপুষ্প (CBCB) |
| [ ] | `st-michael` | Prayer to St. Michael the Archangel | প্রধান দূত মিখাইলের প্রার্থনা | Traditional Catholic (Pope Leo XIII) | ভক্তিপুষ্প (CBCB) |

## Phase 4 — Canticles, Seasonal & Devotions (7)

| Done | Slug | English Title | Bangla Title (`title_bn`) | `source_en` | `source_bn` |
| :---: | --- | --- | --- | --- | --- |
| [ ] | `come-holy-spirit` | Come, Holy Spirit | এসো, হে পবিত্র আত্মা | Compendium of the CCC / Manual of Indulgences | ভক্তিপুষ্প (CBCB) |
| [ ] | `divine-mercy-chaplet` | Chaplet of Divine Mercy | দিব্য করুণার জপমালা | Traditional Catholic (St. Faustina Diary) | ভক্তিপুষ্প (CBCB) |
| [ ] | `benedictus` | Benedictus (Canticle of Zechariah) | বেনেদিক্তুস (যাকারিয়ের স্তুতিগীত) | Liturgy of the Hours / Luke 1:68–79 | নতুন নিয়ম (CBCB) / ভক্তিপুষ্প |
| [ ] | `magnificat` | Magnificat (Canticle of Mary) | মাগনিফিকাত (মা মারিয়ার স্তুতিগীত) | Liturgy of the Hours / Luke 1:46–55 | নতুন নিয়ম (CBCB) / ভক্তিপুষ্প |
| [ ] | `nunc-dimittis` | Nunc Dimittis (Canticle of Simeon) | নুঙ্ক দিমিত্তিস (সিমিওনের স্তুতিগীত) | Liturgy of the Hours / Luke 2:29–32 | নতুন নিয়ম (CBCB) / ভক্তিপুষ্প |
| [ ] | `o-antiphons` | The O Antiphons (Dec 17–23) | ‘ও’ প্রতিগীত (১৭–২৩ ডিসেম্বর) | Liturgy of the Hours (Advent Vespers) | ভক্তিপুষ্প / CBCB প্রার্থনাক্রম |
| [ ] | `te-deum` | Te Deum (Hymn of Thanksgiving) | তে দেউম (তোমাকে স্তুতি করি) | Liturgy of the Hours / Manual of Indulgences | ভক্তিপুষ্প (CBCB) |

## Phase 5 — Long Devotions & Litanies (4)

| Done | Slug | English Title | Bangla Title (`title_bn`) | `source_en` | `source_bn` |
| :---: | --- | --- | --- | --- | --- |
| [ ] | `stations-of-the-cross` | Stations of the Cross | ক্রুশের পথ (১৪টি স্থান) | Traditional Catholic (St. Alphonsus Liguori / Public Domain) | ভক্তিপুষ্প (CBCB) |
| [ ] | `litany-of-loreto` | Litany of Loreto (Blessed Virgin Mary) | মা মারিয়ার স্তুতিমালা (লরেতোর স্তুতিমালা) | Manual of Indulgences / Vatican | ভক্তিপুষ্প (CBCB) |
| [ ] | `litany-of-sacred-heart` | Litany of the Sacred Heart of Jesus | যিশুর পবিত্র হৃদয়ের স্তুতিমালা | Manual of Indulgences / Vatican | ভক্তিপুষ্প (CBCB) |
| [ ] | `litany-of-saints` | Litany of the Saints (Short Form) | সাধুদের স্তুতিমালা (সংক্ষিপ্ত) | Roman Missal / Liturgy of the Hours | ভক্তিপুষ্প (CBCB) |

---

## Workflow Per Phase
1. Verify/paste exact **English** wording (if aligning to a specific edition) and exact **Bangla** text from *ভক্তিপুষ্প*.
2. Update `title_bn`, `summary_bn`, `### English`, `### বাংলা (Bengali)`, `source_en` / `source_bn`, and `about_en` / `about_bn` (significance, reason, meaning) in each `.md` file in that phase, following the **Prayer Formatting & Line-Break Standard** above.
3. Add `source_en`, `source_bn`, `about_en`, and `about_bn` parsing to `src/lib/liturgical/content/index.ts`.
4. Render the subtle source citation line and the **`i` button floating popover** (defaulting to Bangla with a `বাংলা | English` toggle) in both `DayDetailDrawer` and `/faith/daily-prayer`.
5. Visually check each updated prayer in `DayDetailDrawer` (both `বাংলা` and `English` toggles) to confirm separate lines, stanza gaps, clean source attribution, and popover readability.
6. Run `npx vitest run src/lib/liturgical/content.test.ts` to verify structure and CBCB terminology checks pass.
7. Check off completed items above.
