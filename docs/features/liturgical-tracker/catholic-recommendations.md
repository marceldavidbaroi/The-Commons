# Catholic Liturgical Year & Daily Prayer Plan (EN / BN)

> **Main Goal:** Give the user complete, accurate **Catholic info and prayers for the day** (EN + BN) — computed deterministically from the General Roman Calendar, with zero bloated copyrighted text and clean separation between **Engine metadata**, **public-domain prayer content**, and **UI**.

*(Already completed in the codebase: full-year Lectionary citations for Cycles A/B/C & I/II via `lectionary-plan.md`, 7 liturgical seasons, ~210 fixed events, 8 core prayers, Rosary mystery mapping, Apostles & Mission Maps, and `DayDetailDrawer`.)*

---

## Architecture Principles

1. **Engine vs. Static Content Split:**
   - **Computed in `engine.ts` (zero prose files):** Psalter Week (`I–IV`), Gloria / Creed rules, Gospel Acclamation (`Alleluia` vs Lenten verse), Fasting / Abstinence (with Friday Solemnity override), Holy Days of Obligation / Vigil flag, Octave day, First Friday / First Saturday, Monthly Dedication, active O Antiphons / Novena / Stations banner.
   - **Static Markdown (`src/lib/liturgical/content/`):** Only public-domain traditional prayers, seasonal devotions, and short bilingual guides.
   - **External links / metadata only (Copyright & Size rule):** Official English texts for the **Liturgy of the Hours** and **Mass Propers (Collects, Entrance/Communion Antiphons)** are copyrighted and very large — store metadata/references and external links rather than copying full texts locally.
2. **Regional Calendar Note (Universal vs. CBCB / Bangladesh):**
   - `engine.ts` defaults to the **Universal General Roman Calendar** (`epiphanyOnSunday: false`).
   - Holy Days of Obligation and transfer rules for **Epiphany / Ascension / Corpus Christi** vary by bishops' conference (e.g., Bangladesh CBCB). Flag regional-transferable feasts explicitly rather than hard-coding one country's law.
3. **Daily Prayer Rhythm:**
   - Organize daily prayers by time of day (**Morning → Midday → Evening / Night**) plus **Today's Devotion / Season**, so `/faith/daily-prayer` and `DayDetailDrawer` answer *"what should I pray today?"* immediately.
4. **Catholic Bengali (CBCB) Terminology Standard:**
   - All Bangla text must follow **Catholic Church Bengali (CBCB / বাংলাদেশ কাথলিক বিশপ সম্মিলনী)** liturgical usage — consistent with `seasons.ts`, `lectionary-plan.md`, and `content/prayers/`:
     - Use **মারিয়া / মা মারিয়া / পবিত্রা কুমারী মারিয়া / ঈশ্বরের জননী** (not `মেরী`).
     - Use **সামসঙ্গীত** (not `গীতসংহিতা`), **মঙ্গলসমাচার**, **প্রেরিত চরিত**, **ঐশপ্রকাশ**.
     - Use **খ্রিস্টযাগ** (Mass), **পবিত্র খ্রিস্টপ্রসাদ / সৎপ্রসাদ** (Eucharist/Communion), **পাপস্বীকার / মিলন-সংস্কার** (Confession/Reconciliation), **সপ্তসংস্কার** (Sacraments).
     - Use **জপমালা** (Rosary), **ক্রুশের পথ** (Stations of the Cross), **নৈশ প্রার্থনা** (Compline), **নবদিন প্রার্থনা** (Novena), **প্রধান দূত** (Archangel).
     - Core prayers must match traditional Catholic Bengali wording (e.g., *হে আমাদের স্বর্গস্থ পিতা…*, *প্রণাম মারিয়া, প্রসাদে পূর্ণা…*, *পিতা ও পুত্র ও পবিত্র আত্মার মহিমা…*).

---

## Reference Catalog (Catholic Elements — EN / BN)

### 1. Liturgy of the Hours (Divine Office) — দিব্য প্রার্থনাক্রম (প্রার্থনা-ঘণ্টা)

খ্রিস্টযাগ (মাস)-এর পর এটিই গির্জার সবচেয়ে গুরুত্বপূর্ণ প্রতিদিনের সরকারি প্রার্থনা।

| Item (English) | বাংলা অনুবাদ | Description / ব্যাখ্যা | Implementation |
| --- | --- | --- | --- |
| Morning Prayer (*Lauds*) | প্রভাতী প্রার্থনা | দিন শুরুর স্তুতি ও সামসঙ্গীত প্রার্থনা | Metadata + external link |
| Evening Prayer (*Vespers*) | সান্ধ্য প্রার্থনা | দিন শেষে ধন্যবাদ ও প্রার্থনা | Metadata + external link |
| Night Prayer (*Compline*) | নৈশ প্রার্থনা | ঘুমানোর আগে শান্তি ও ক্ষমার প্রার্থনা | Metadata + static Night Prayer bundle |
| Office of Readings | পাঠ্য প্রার্থনাক্রম | পবিত্র শাস্ত্র ও গির্জা-পিতাদের লেখা থেকে পাঠ | Reference link only |
| Daytime Prayer (*Terce, Sext, None*) | দিবা প্রার্থনা | সকাল ৯টা, দুপুর ১২টা ও বিকাল ৩টার সংক্ষিপ্ত প্রার্থনা | Reference link only |
| 4-Week Psalter Cycle (`Week I–IV`) | ৪-সপ্তাহের সামসঙ্গীত চক্র | চার সপ্তাহ ধরে সামসঙ্গীত আবৃত্তির ধারাবাহিক নিয়ম | **Computed in `engine.ts`** |
| Invitatory Psalm | আহ্বানমূলক সামসঙ্গীত | দিনের শুরুতে ঈশ্বরের প্রশংসায় আহ্বান | Basics guide |
| Gospel Canticles (*Benedictus, Magnificat, Nunc Dimittis*) | মঙ্গলসমাচারের স্তুতিগীত | যাকারিয়, মা মারিয়া ও সিমিওনের গান | Static `.md` (Phase 4) |
| **O Antiphons** (Dec 17–23) | **‘ও’ প্রতিগীত** (১৭–২৩ ডিসেম্বর) | বড়দিনের আগে ৭ দিনের বিশেষ আগমনকালীন প্রার্থনা | **Date-resolved + static `.md`** |

### 2. Mass Texts & Rules — খ্রিস্টযাগের নিয়ম ও নির্দেশনা

| Item (English) | বাংলা অনুবাদ | Description / ব্যাখ্যা | Implementation |
| --- | --- | --- | --- |
| Gloria / Creed rules | গ্লোরিয়া ও বিশ্বাস-বচন নিয়ম | কোন দিনে ‘সর্বোচ্চ স্থানে’ ও ‘বিশ্বাস’ বলা হয় বা বাদ দেওয়া হয় | **Computed in `engine.ts`** |
| Gospel Acclamation (*Alleluia* / Lenten verse) | মঙ্গলসমাচারের জয়ধ্বনি | পাঠের আগে গীত ‘হালেলুইয়া’ বা প্রায়শ্চিত্তকালীন স্তব | **Computed in `engine.ts`** |
| Sequences | বিশেষ স্তবগীত (সিকোয়েন্স) | পুনরুত্থান, পেন্তেকস্ত ও পবিত্র দেহ-রক্ত পর্বে পঠিত গীত | Flag in `engine.ts` + reference |
| Entrance / Communion Antiphon | প্রবেশ ও খ্রিস্টপ্রসাদ প্রতিগীত | খ্রিস্টযাগের শুরু ও প্রসাদ গ্রহণের মূল বাক্য | External link / optional future |
| Collect (Opening Prayer) | সূচনা প্রার্থনা | দিনের মূল ভাবনার সারসংক্ষেপ প্রার্থনা | External link / optional future |

### 3. Fasting, Abstinence & Penance — উপবাস, মাংস-বর্জন ও তপস্যা

| Item (English) | বাংলা অনুবাদ | Rule / নিয়ম | Implementation |
| --- | --- | --- | --- |
| Obligatory Fasting & Abstinence | আবশ্যিক উপবাস ও মাংস-বর্জন | **Ash Wednesday** & **Good Friday** (1 full meal + 2 smaller; no meat) | **Computed in `engine.ts`** |
| Friday Abstinence | শুক্রবারে মাংস-বর্জন | Every Friday in Lent (and year-round Friday penance) — **lifted if a Solemnity falls on Friday** | **Computed in `engine.ts`** |
| Eucharistic Fast | খ্রিস্টপ্রসাদ-পূর্ব উপবাস | At least 1 hour before Holy Communion (water/medicine exempt) | Static info note / guide |
| Three Pillars of Lent | প্রায়শ্চিত্তকালের তিন স্তম্ভ | Prayer (প্রার্থনা), Fasting (উপবাস), Almsgiving (দান) | Season badge / guide |

### 4. Holy Days of Obligation, Octaves & Vigils — আবশ্যিক মহাপর্ব, অষ্টক ও জাগরণী

| Item (English) | বাংলা অনুবাদ | Description / ব্যাখ্যা | Implementation |
| --- | --- | --- | --- |
| Holy Days of Obligation flag | আবশ্যিক মহাপর্বের চিহ্ন | Universal list + note that local conferences (e.g. CBCB) may transfer or dispense | **Flag in `fixed-events` & `engine.ts`** |
| Vigil / Anticipated Masses | জাগরণী / পূর্ব-সান্ধ্য খ্রিস্টযাগ | Saturday evening & eves of major Solemnities | Badge on preceding evening |
| **Octaves** (Christmas & Easter) | **অষ্টক** (বড়দিন ও পুনরুত্থান) | 8 consecutive days celebrating Christmas (Dec 25–Jan 1) & Easter (Easter Sun–Divine Mercy Sun) | **Computed in `engine.ts`** |

### 5. Seasonal Devotions, Monthly Dedications & Recurring Days — ঋতু ও মাসভিত্তিক ভক্তি

| Trigger Rule | Item (English) | বাংলা অনুবাদ | Implementation |
| --- | --- | --- | --- |
| Advent Sun 1–4 | Advent Wreath Themes | আগমন-মালার সাপ্তাহিক ভাবনা (আশা, শান্তি, আনন্দ *Gaudete*, ভালোবাসা) | **Computed banner** |
| Dec 17–23 | O Antiphons | ‘ও’ প্রতিগীত (১৭–২৩ ডিসেম্বর) | **Date-resolved prayer** |
| Dec 1–24 | Jesse Tree | যিশের বৃক্ষ | Optional Phase 4 guide |
| Epiphany (Jan 6) | Epiphany House Blessing (`C+M+B`) | প্রকাশ-পর্বের গৃহ আশীর্বাদ | **Date-resolved note** |
| Lenten Fridays | **Stations of the Cross** | **ক্রুশের পথ** (১৪টি স্থান) | **Date-resolved banner + `.md`** |
| Holy Week | Chrism Mass, Tenebrae, Easter Vigil (*Exsultet*) | ক্রিসম খ্রিস্টযাগ, তেনেব্রে ও পুনরুত্থান জাগরণী | Day note / badge |
| Good Friday → Divine Mercy Sun | Divine Mercy Novena | দিব্য করুণার নবদিন (৯ দিন) | **Computed Day `1–9` badge** |
| Ascension + 1 → Pentecost | Pentecost Novena | পেন্তেকস্তের নবদিন (৯ দিন) | **Computed Day `1–9` badge** |
| 1st Friday of Month | First Friday (Sacred Heart) | প্রথম শুক্রবার (যিশুর পবিত্র হৃদয়) | **Computed in `engine.ts`** |
| 1st Saturday of Month | First Saturday (Immaculate Heart) | প্রথম শনিবার (মা মারিয়ার নির্মল হৃদয়) | **Computed in `engine.ts`** |

#### Monthly Dedications — মাসভিত্তিক বিশেষ ভক্তি

| Month | English | বাংলা |
| --- | --- | --- |
| January | Holy Name of Jesus | যিশুর পবিত্র নাম |
| February | Holy Family | পবিত্র পরিবার |
| March | St. Joseph | সাধু যোসেফ |
| April | Blessed Sacrament (Eucharist) | পরম পবিত্র খ্রিস্টপ্রসাদ |
| May | Blessed Virgin Mary | পবিত্রা কুমারী মারিয়া |
| June | Sacred Heart of Jesus | যিশুর পবিত্র হৃদয় |
| July | Precious Blood of Jesus | যিশুর বহুমূল্য রক্ত |
| August | Immaculate Heart of Mary | মা মারিয়ার নির্মল হৃদয় |
| September | Our Lady of Sorrows | শোকাতুর মা মারিয়া |
| October | Holy Rosary | পবিত্র জপমালা |
| November | Holy Souls in Purgatory | শোধনাগারের পবিত্র আত্মাগণ |
| December | Immaculate Conception / Advent | নিষ্কলঙ্ক গর্ভধারণ ও আগমনকাল |

### 6. Missing Traditional Prayers (`src/lib/liturgical/content/prayers/`)

Existing (8): `our-father`, `hail-mary`, `glory-be`, `angelus`, `regina-caeli`, `salve-regina`, `act-of-contrition`, `morning-offering`.

| Prayer (English) | বাংলা অনুবাদ | Time / Usage | Target Slug |
| --- | --- | --- | --- |
| Apostles' Creed | প্রেরিতদের বিশ্বাস-বচন | Core / Rosary | `apostles-creed` |
| Nicene Creed | নিসীয় বিশ্বাস-বচন | Sunday / Solemnity | `nicene-creed` |
| Fatima Prayer | ফাতিমা প্রার্থনা | Rosary decade | `fatima-prayer` |
| Divine Mercy Chaplet | দিব্য করুণার জপমালা | 3:00 PM / Eastertide | `divine-mercy-chaplet` |
| Acts of Faith, Hope, and Charity | বিশ্বাস, আশা ও ভালোবাসার স্তব | Daily / `spec.md` gap | `acts-of-faith-hope-charity` |
| Spiritual Communion | আধ্যাত্মিক খ্রিস্টপ্রসাদ | When not at Mass | `spiritual-communion` |
| Grace Before & After Meals | খাবারের আগে ও পরের প্রার্থনা | Everyday | `grace-before-after-meals` |
| Examination of Conscience | আত্মপরীক্ষা | Night / মিলন-সংস্কার | `examination-of-conscience` |
| Guardian Angel Prayer | রক্ষক দূতের প্রার্থনা | Morning / Night | `guardian-angel` |
| St. Michael the Archangel | প্রধান দূত মিখাইলের প্রার্থনা | Protection | `st-michael` |
| Come, Holy Spirit (*Veni Sancte Spiritus*) | এসো, হে পবিত্র আত্মা | Daily / Pentecost | `come-holy-spirit` |
| Memorare | স্মরণ করো (*মেমোরারে*) | Marian devotion | `memorare` |
| Anima Christi | খ্রিস্টের আত্মা | After Communion | `anima-christi` |
| Te Deum | তোমাকে স্তুতি করি (*তে দেউম*) | Thanksgiving / Dec 31 | `te-deum` (Phase 4) |
| Litanies (Saints, Loreto, Sacred Heart) | স্তুতিমালা (সাধুগণ, মা মারিয়া, পবিত্র হৃদয়) | Devotional | `litany-*` (Phase 4) |

### 7. Spiritual Practices & Reference Guides (`Library → Basics` / `/faith/bible-history`)

| Item (English) | বাংলা অনুবাদ | Placement |
| --- | --- | --- |
| **Lectio Divina** (4 steps: Read, Meditate, Pray, Contemplate) | পবিত্র পাঠ-ধ্যান (*লেকসিও দিভিনা*) | Guide + Daily prompt |
| Sacraments & Precepts of the Church | সপ্তসংস্কার ও গির্জার বিধিমালা | `Library → Basics` |
| Saints' Commons & Patronages | সাধুদের সাধারণ পাঠ ও আশ্রয়দাতা তালিকা | `Library → Basics` |
| Ember Days & Rogation Days | মৌসুমি তপস্যা ও ফসল-প্রার্থনা দিবস | `Library → Basics` |
| Church World Days (Peace Jan 1, Sick Feb 11, Mission Sunday, Poor) | গির্জার বিশ্ব দিবসসমূহ | Optional badge / guide |

---

## Proposed Data Model (`src/lib/liturgical/types.ts`)

Add compact computed fields to `LiturgicalDay` (zero database changes required):

```ts
export type PsalterWeek = 1 | 2 | 3 | 4;
export type FastingRule = 'fast_and_abstain' | 'abstain' | 'none';
export type PrayerSlot = 'morning' | 'midday' | 'evening' | 'night' | 'anytime';

export interface DailyMassRules {
	gloria: boolean;
	creed: boolean;
	acclamation: 'alleluia' | 'lenten';
	sequence?: 'victimae_paschali' | 'veni_sancte' | 'lauda_sion' | 'stabat_mater';
}

export interface DailyObservances {
	fasting: FastingRule;
	/** True when a Friday Solemnity lifts Friday abstinence */
	abstinenceDispensed?: boolean;
	isHolyDayOfObligation: boolean;
	/** True if local conferences may transfer/dispense this HDO */
	isRegionalTransferable?: boolean;
	isVigilEve?: boolean;
	octaveDay?: number; // 1..8 for Christmas & Easter octaves
	isFirstFriday: boolean;
	isFirstSaturday: boolean;
}

export interface DailyDevotion {
	id: string;
	title_en: string;
	title_bn: string;
	note_en?: string;
	note_bn?: string;
	prayer_slug?: string;
	/** e.g. 'Day 3 of 9' for Divine Mercy / Pentecost Novena */
	progressLabel?: string;
}

export interface MonthlyDedication {
	month: number; // 1..12
	title_en: string;
	title_bn: string;
}
```

Extend `LiturgicalDay` with:
- `psalterWeek: PsalterWeek`
- `massRules: DailyMassRules`
- `observances: DailyObservances`
- `monthlyDedication: MonthlyDedication`
- `devotions: DailyDevotion[]`

Extend `FixedEvent` (optional):
- `isHolyDayOfObligation?: boolean`
- `isRegionalTransferable?: boolean`

---

## Phased Implementation Plan

### Phase 1 — Computed Daily Info (`types.ts`, `engine.ts`, `data/devotions.ts`)
*Zero new large prose files. Instantly makes every calendar day rich with accurate Catholic rules.*

- [x] **1A.** Add `PsalterWeek`, `FastingRule`, `DailyMassRules`, `DailyObservances`, `DailyDevotion`, `MonthlyDedication` to `src/lib/liturgical/types.ts` and attach them to `LiturgicalDay`.
- [x] **1B.** Create `src/lib/liturgical/data/devotions.ts` with static EN/BN maps for:
  - 12 Monthly Dedications
  - Advent Wreath week themes (Weeks 1–4)
  - O Antiphon titles/dates (`12-17` to `12-23`)
  - Universal Holy Days of Obligation set (`01-01`, `01-06`, `03-19`, `06-29`, `08-15`, `11-01`, `12-08`, `12-25`, plus movable Ascension & Corpus Christi) with `isRegionalTransferable` markers.
- [x] **1C.** Implement pure helper functions in `src/lib/liturgical/engine.ts`:
  - `getPsalterWeek(season, seasonWeek)` (`((seasonWeek - 1) % 4) + 1`, with proper Advent/Christmas/Lent/Easter alignment).
  - `getMassRules(day)`:
    - `gloria`: Sundays outside Advent/Lent, Solemnities, Feasts, Octaves (except Good Friday/Holy Saturday).
    - `creed`: Sundays & Solemnities.
    - `acclamation`: `'lenten'` during Lent/Holy Week (Ash Wed → Holy Sat), `'alleluia'` otherwise.
    - `sequence`: Easter Sun (`victimae_paschali`), Pentecost (`veni_sancte`), Corpus Christi (`lauda_sion`), Sep 15 Our Lady of Sorrows (`stabat_mater`).
  - `getObservances(day)`:
    - Ash Wednesday & Good Friday → `'fast_and_abstain'`.
    - Fridays in Lent → `'abstain'`, unless `celebration.rank === 'solemnity'` (`abstinenceDispensed: true`).
    - First Friday (`dayOfWeek === 5 && day <= 7`) & First Saturday (`dayOfWeek === 6 && day <= 7`).
    - Octave day `1..8` for Christmas (`Dec 25–Jan 1`) & Easter (`Easter..Divine Mercy Sun`).
  - `getDailyDevotions(day)`: resolves Advent Wreath, O Antiphons (`12-17..23`), Epiphany Blessing (`01-06`), Lenten Friday Stations of the Cross, Divine Mercy Novena (`Good Friday..Divine Mercy Sun`, Day `1..9`), Pentecost Novena (`Ascension+1..Pentecost`, Day `1..9`).
- [x] **1D.** Add Vitest unit tests in `src/lib/liturgical/engine.test.ts` covering Friday Solemnity override, Ash Wed/Good Fri fasting, Lenten Gloria/Alleluia suppression, O Antiphons, Novena day counts, First Fri/Sat, and Octave boundaries across 2025–2028.

---

### Phase 2 — Missing Core Traditional Prayers (`src/lib/liturgical/content/prayers/`)
*All public-domain EN/BN prayers using existing YAML frontmatter (`slug`, `title_en`, `title_bn`, `category`, `season?`, `summary_en`, `summary_bn`). Add optional `slot` (`morning | midday | evening | night | anytime`).*

- [x] **2A. Core Creeds & Rosary (3 files):**
  - `apostles-creed.md`, `nicene-creed.md`, `fatima-prayer.md`
- [x] **2B. Daily Rhythm & Everyday Prayers (5 files):**
  - `acts-of-faith-hope-charity.md`, `grace-before-after-meals.md`, `examination-of-conscience.md`, `guardian-angel.md`, `spiritual-communion.md`
- [x] **2C. Traditional Devotions & Chaplet (5 files):**
  - `divine-mercy-chaplet.md`, `st-michael.md`, `come-holy-spirit.md`, `memorare.md`, `anima-christi.md`
- [x] **2D. Update `content/index.ts` & `content.test.ts`:**
  - Parse optional `slot` frontmatter into `PrayerDoc`.
  - Verify all Bengali prayer texts follow the **CBCB Catholic Bengali terminology standard** (e.g., `মারিয়া`, `সামসঙ্গীত`, `খ্রিস্টপ্রসাদ`, `মিলন-সংস্কার`, `প্রধান দূত`).
  - Assert every `prayer_slug` referenced by `FIXED_EVENTS` and `devotions.ts` resolves to a real prayer file.

---

### Phase 3 — "Today's Info & Prayers" UI
*Direct delivery of the main goal across both `DayDetailDrawer` and `/faith/daily-prayer`.*

- [x] **3A. Upgrade `DayDetailDrawer.svelte`:**
  - Show compact info chips row: `Psalter Week X`, `Gloria` / `No Gloria`, `Creed`, `Alleluia` / `No Alleluia`, `Fast & Abstain` / `Abstain` / `HDO`, `Octave Day N`.
  - Render **Today's Devotions** banner when `day.devotions.length > 0` (e.g., *O Antiphon*, *Stations of the Cross*, *Divine Mercy Novena — Day 4/9*, *First Friday*).
  - Show **Monthly Dedication** line under the hero or About Today section.
  - Replace single `linkedPrayer` with a compact **Today's Prayers** list (seasonal Angelus/Regina Caeli + feast prayer + active devotion prayer + optional Lectio Divina link).
- [x] **3B. Upgrade `/faith/daily-prayer/+page.svelte`:**
  - Add a **Today** tab/panel above or alongside the Prayer Library showing:
    - **Today's Status:** Season, feast, Psalter week, fasting/observance pills, monthly dedication.
    - **Morning:** Morning Offering, Guardian Angel, Angelus/Regina Caeli.
    - **Midday / 3 PM:** Angelus/Regina Caeli, Divine Mercy Chaplet, Rosary mystery of the day.
    - **Evening / Night:** Examination of Conscience, Act of Contrition, Salve Regina.
    - **Seasonal / Active Devotion:** Auto-surfaced from `todayDay.devotions`.
  - Keep the existing `LiturgicalLibraryView` (`category="prayers"`) accessible for browsing all prayers.
- [x] **3C. Optional external links:**
  - Add clean non-copyrighted reference links for **Liturgy of the Hours** (Lauds/Vespers/Compline) and **Mass Readings/Propers** without duplicating copyrighted texts locally.

---

### Phase 4 — Deepening Reference & Devotional Guides (Optional)
*Belongs primarily in `/faith/bible-history` (`Library → Basics`) so the daily flow stays clean.*

- [ ] **4A.** `content/guides/lectio-divina.md` — 4-step guide (EN/BN) linked from `DayDetailDrawer` readings.
- [ ] **4B.** `content/guides/sacraments-and-precepts.md` — 7 Sacraments, 5 Precepts of the Church, Eucharistic Fast.
- [ ] **4C.** `content/prayers/stations-of-the-cross.md` (14 stations short EN/BN meditation), `o-antiphons.md` (Dec 17–23), `te-deum.md`, Gospel Canticles (`benedictus`, `magnificat`, `nunc-dimittis`).
- [ ] **4D.** Litanies (`litany-of-saints.md`, `litany-of-loreto.md`, `litany-of-sacred-heart.md`).
- [ ] **4E.** Seasonal/Historical extras: Jesse Tree guide, Ember & Rogation Days, Saints' Commons & Patronages, Church World Days list.
