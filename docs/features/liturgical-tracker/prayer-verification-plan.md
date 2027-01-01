# Prayer Verification & Source Citation Plan (EN / BN)

> **Goal:** Verify every prayer in `src/lib/liturgical/content/prayers/` (30 files) word-for-word against authoritative Catholic **English** books and ***ভক্তিপুষ্প* (*Bhokti Puspo*, CBCB)** in **Bangla**.
> **Current state:** All 30 files are formatted with `### English` / `### বাংলা (Bengali)` sections and `source_en` / `source_bn` metadata, **but all 30 Bangla texts are currently `status_bn: draft`** and no English verification status (`status_en`) is tracked yet.
> **Related doc:** [bhokti-puspo-sync.md](./bhokti-puspo-sync.md) (formatting rules, popover spec, and initial sync log).

---

## Authoritative Reference Books

### English Books
| Code | Book / Document | Publisher / Edition | Use |
| --- | --- | --- | --- |
| **CCCC** | *Compendium of the Catechism of the Catholic Church* — Appendix A: Common Prayers | Vatican / Libreria Editrice Vaticana (2005) | Core prayers, traditional devotions (*Our Father, Hail Mary, Glory Be, Angelus, Regina Caeli, Salve Regina, Memorare, Acts of Faith/Hope/Charity, Guardian Angel, Anima Christi*) |
| **RM** | *The Roman Missal* (3rd Typical Edition, ICEL) | ICEL / USCCB (2011) | Mass Creeds (*Nicene Creed, Apostles' Creed*) and Liturgical Collects *(copyrighted; verify phrasing and note edition)* |
| **LOTH** | *The Liturgy of the Hours* / *Christian Prayer* | ICEL / Catholic Book Publishing (1975) | Gospel Canticles (*Benedictus, Magnificat, Nunc Dimittis*), *Te Deum*, and *O Antiphons* *(copyrighted; note public-domain fallback if used)* |
| **EI** | *Enchiridion Indulgentiarum* (*Manual of Indulgences*, 4th ed.) | Vatican / USCCB (1999 / 2006) | Traditional indulgenced prayers & Litanies (*Litany of Loreto, Sacred Heart, Saints, St. Michael, Come Holy Spirit*) |
| **BB** | *Book of Blessings* | ICEL / Liturgical Press (1989) | *Grace Before and After Meals* |
| **RP** | *Rite of Penance* | ICEL (1974) | *Act of Contrition* |
| **FD** | *Diary: Divine Mercy in My Soul* — St. Maria Faustina Kowalska | Marian Press | *Chaplet of Divine Mercy* |
| **SAL** | *The Way of the Cross* — St. Alphonsus Liguori (Public Domain) | Traditional Catholic | *Stations of the Cross* |
| **RSVCE** | *Revised Standard Version, Catholic Edition* (or NRSVCE) | Ignatius Press / Oxford | Scriptural basis for Gospel Canticles (*Luke 1–2*) |

### Bangla Books
| Code | Book / Document | Publisher | Use |
| --- | --- | --- | --- |
| **BP** | ***ভক্তিপুষ্প* (*Bhokti Puspo*)** | Catholic Bishops' Conference of Bangladesh (CBCB) | Primary standard Catholic prayer book in Bangladesh (exact titles, pronouns, versicle/response labels, wording) |
| **NT-BN** | ***পবিত্র বাইবেল — নতুন নিয়ম*** | CBCB | Gospel canticles (*Benedictus, Magnificat, Nunc Dimittis*) when cross-checking Scripture wording |
| **BP-LIT** | ***রোমীয় খ্রিস্টযাগ পুস্তক* / CBCB প্রার্থনাক্রম** | CBCB | Seasonal liturgical texts (*O Antiphons*, *Litany of the Saints*, *Te Deum*) if not printed verbatim in *ভক্তিপুষ্প* |

---

## Known Issues to Fix During Verification
- **Bangla register & pronoun consistency:** Check `তুমি / তোমার` vs `আপনি / আপনার` in every prayer against *ভক্তিপুষ্প*.
  - Example: `angelus.md` currently mixes `আপনার কথামতোই` in V/R with `তোমার প্রসাদ` in the Collect.
- **Literal translations from English:** Replace awkward calques with exact *ভক্তিপুষ্প* phrasing.
  - Example: `salve-regina.md` uses `হেভের নির্বাসিত সন্তান`, `অশ্রু-উপত্যকায়`, `দীর্ঘশ্বাস ফেলি`, `মধ্যস্থতাকারিণী`.
- **Title cleanup:** Verify exact *ভক্তিপুষ্প* headings for `glory-be`, `salve-regina`, `regina-caeli` (`রাণী` vs `রানি`), `memorare`, and `litany-of-loreto`.
- **English register clarity:** Keep traditional `thee/thy/thou` where **CCCC** uses it (e.g., *Our Father, Hail Mary, Glory Be, Angelus, Salve Regina*) and modern **RM 2011** ICEL wording for the Creeds (*Apostles' Creed, Nicene Creed*). Confirm each file explicitly matches its cited book rather than mixing sources.

---

## Frontmatter Verification Status Schema
Each `.md` file should track verification separately for Bangla and English:
```yaml
source_en: Compendium of the CCC (Appendix A: Common Prayers)
source_bn: ভক্তিপুষ্প (CBCB)
status_bn: draft      # change to "verified" only after checking printed ভক্তিপুষ্প
status_en: draft      # optional: add and change to "verified" after checking cited English book
```

---

## Verification Checklist — All 30 Prayers

### Phase 1 — Core Daily Prayers (6)
| File | English Book | Bangla Book | EN Status | BN Status | Notes to Check |
| --- | --- | --- | :---: | :---: | --- |
| `our-father.md` | **CCCC** (Common Prayers) / Matt 6:9–13 | **BP** | draft | draft | Confirm `প্রলোভনে পাতিত হতে দিও না` vs exact *BP* line |
| `hail-mary.md` | **CCCC** (Common Prayers) / Luke 1:28, 42 | **BP** | draft | draft | Confirm `প্রসাদে পূর্ণা` / `প্রভু তোমার সহায়` / final line order |
| `glory-be.md` | **CCCC** (Common Prayers) | **BP** | draft | draft | Confirm title & `আদিতে যেমন ছিল...` wording |
| `apostles-creed.md` | **RM** (2011) / **CCCC** | **BP** | draft | draft | EN uses modern ICEL (`descended into hell`, `is seated`); verify BN |
| `nicene-creed.md` | **RM** (2011) / **CCCC** | **BP** | draft | draft | EN: check `consubstantial` vs older `one in being`; verify full BN |
| `act-of-contrition.md` | **CCCC** / **RP** | **BP** | draft | draft | Specify exact traditional vs *RP* English form |

### Phase 2 — Daily Rhythm & Everyday Prayers (7)
| File | English Book | Bangla Book | EN Status | BN Status | Notes to Check |
| --- | --- | --- | :---: | :---: | --- |
| `morning-offering.md` | **EI** / Traditional Apostleship of Prayer | **BP** | draft | draft | Confirm standard *BP* morning offering text |
| `guardian-angel.md` | **CCCC** (Common Prayers) | **BP** | draft | draft | Check rhyme/phrasing in BN |
| `grace-before-after-meals.md` | **CCCC** / **BB** | **BP** | draft | draft | Verify both Before and After Meals sections |
| `acts-of-faith-hope-charity.md` | **CCCC** (Common Prayers) | **BP** | draft | draft | Verify all three acts individually |
| `examination-of-conscience.md` | Traditional Catholic / USCCB | **BP** | draft | draft | Confirm *BP* evening self-examination steps |
| `spiritual-communion.md` | Traditional (St. Alphonsus Liguori) | **BP** | draft | draft | Verify exact *BP* wording |
| `anima-christi.md` | **CCCC** / **EI** | **BP** | draft | draft | Confirm stanza order & *BP* wording |

### Phase 3 — Marian & Rosary Prayers (6)
| File | English Book | Bangla Book | EN Status | BN Status | Notes to Check |
| --- | --- | --- | :---: | :---: | --- |
| `angelus.md` | **CCCC** / **EI** | **BP** | draft | draft | **Fix mixed pronouns** (`আপনার` vs `তোমার`) & Collect wording |
| `regina-caeli.md` | **CCCC** / **LOTH** | **BP** | draft | draft | Check `রাণী` vs `রানি` spelling & Alleluia placement |
| `salve-regina.md` | **CCCC** (Common Prayers) | **BP** | draft | draft | **Replace literal phrasing** (`হেভের`, `অশ্রু-উপত্যকায়`, etc.) |
| `fatima-prayer.md` | Traditional Catholic (Rosary) | **BP** | draft | draft | Verify exact *BP* line breaks & wording |
| `memorare.md` | **CCCC** / **EI** | **BP** | draft | draft | Verify exact *BP* heading & text |
| `st-michael.md` | **EI** / Traditional (Pope Leo XIII) | **BP** | draft | draft | Verify full prayer against *BP* |

### Phase 4 — Canticles, Seasonal & Devotions (7)
| File | English Book | Bangla Book | EN Status | BN Status | Notes to Check |
| --- | --- | --- | :---: | :---: | --- |
| `come-holy-spirit.md` | **CCCC** / **EI** | **BP** | draft | draft | Verify V/R & Collect |
| `divine-mercy-chaplet.md` | **FD** (St. Faustina Diary) | **BP** | draft | draft | Verify Eternal Father / Sorrowful Passion / Holy God lines |
| `benedictus.md` | **LOTH** / **RSVCE** (Luke 1:68–79) | **NT-BN** / **BP** | draft | draft | Note public-domain vs ICEL copyright for EN |
| `magnificat.md` | **LOTH** / **RSVCE** (Luke 1:46–55) | **NT-BN** / **BP** | draft | draft | Note public-domain vs ICEL copyright for EN |
| `nunc-dimittis.md` | **LOTH** / **RSVCE** (Luke 2:29–32) | **NT-BN** / **BP** | draft | draft | Note public-domain vs ICEL copyright for EN |
| `o-antiphons.md` | **LOTH** (Advent Vespers, Dec 17–23) | **BP-LIT** / **BP** | draft | draft | Verify all 7 antiphons and dates |
| `te-deum.md` | **LOTH** / **EI** | **BP-LIT** / **BP** | draft | draft | Verify complete verse structure |

### Phase 5 — Long Devotions & Litanies (4)
| File | English Book | Bangla Book | EN Status | BN Status | Notes to Check |
| --- | --- | --- | :---: | :---: | --- |
| `stations-of-the-cross.md` | **SAL** (St. Alphonsus Liguori) | **BP** | draft | draft | Verify all 14 station titles & responses |
| `litany-of-loreto.md` | **EI** / Vatican | **BP** | draft | draft | Check recent invocations added by Pope Francis |
| `litany-of-sacred-heart.md` | **EI** / Vatican | **BP** | draft | draft | Verify all invocations & closing Collect |
| `litany-of-saints.md` | **RM** / **LOTH** | **BP-LIT** / **BP** | draft | draft | Confirm short-form selection |

---

## Verification Workflow (Per Phase)
1. **Paste / compare source:** Open the cited English book (e.g., **CCCC** / **RM**) and printed ***ভক্তিপুষ্প* (CBCB)** side by side for that phase's prayers.
2. **Update `.md` files:** Replace unverified wording verbatim, keep exact `### English` / `### বাংলা (Bengali)` headings and line breaks, and flip `status_bn: draft` → `status_bn: verified` (and record `status_en: verified`).
3. **Note edition/page (optional):** When helpful, record page number or edition in `source_bn` (e.g., `ভক্তিপুষ্প (CBCB), পৃ. ...`).
4. **Verify UI & tests:**
   - Check each updated prayer in `/faith/daily-prayer?tab=library`, `Today` tab, and `DayDetailDrawer` under both `বাংলা` and `English` toggles.
   - Run `npx vitest run src/lib/liturgical/content.test.ts` (if present) or `npm run check`.
