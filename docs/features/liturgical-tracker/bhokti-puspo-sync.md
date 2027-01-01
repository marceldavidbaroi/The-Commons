# Bhokti Puspo (ভক্তিপুষ্প) Bangla Prayer Sync Plan

> **Goal:** Replace the Bangla (`title_bn` + `### বাংলা` body) in all **30** prayer files under `src/lib/liturgical/content/prayers/` with exact ***Bhokti Puspo* (*ভক্তিপুষ্প*)** Catholic Bengali wording, phase by phase, while keeping English texts, slugs, and frontmatter intact.

---

## Known Title Issues to Clean Up
- `salve-regina.md` — currently `ত্রাতার জয় (Trittar Joy)` (incorrect/transliterated title; should match *ভক্তিপুষ্প* e.g. *প্রণাম রাণী*).
- `angelus.md` — currently `দূতের বন্দনা (Dutar Bandana)` (remove English transliteration from title).
- `regina-caeli.md` — check `রাণী` vs `রানি` spelling consistency with *ভক্তিপুষ্প*.
- `glory-be.md` — currently `ত্রিত্বের বন্দনা (পিতার ও পুত্রের)` (verify exact *ভক্তিপুষ্প* heading).

---

## Phase 1 — Core Daily Prayers (6)

- [ ] `our-father` — The Lord’s Prayer (Our Father) · `প্রভুর প্রার্থনা (স্বর্গস্থ পিতা)`
- [ ] `hail-mary` — Hail Mary · `প্রণাম মারিয়া`
- [ ] `glory-be` — Glory Be (Doxology) · `ত্রিত্বের বন্দনা (পিতার ও পুত্রের)`
- [ ] `apostles-creed` — Apostles’ Creed · `প্রেরিতদের বিশ্বাস-বচন`
- [ ] `nicene-creed` — Nicene Creed · `নিসীয় বিশ্বাস-বচন`
- [ ] `act-of-contrition` — Act of Contrition · `অনুতাপের প্রার্থনা`

## Phase 2 — Daily Rhythm & Everyday Prayers (7)

- [ ] `morning-offering` — Morning Offering · `প্রভাতী উৎসর্গ`
- [ ] `guardian-angel` — Prayer to My Guardian Angel · `রক্ষক দূতের প্রার্থনা`
- [ ] `grace-before-after-meals` — Grace Before and After Meals · `খাবারের আগে ও পরের প্রার্থনা`
- [ ] `acts-of-faith-hope-charity` — Acts of Faith, Hope, and Charity · `বিশ্বাস, আশা ও ভালোবাসার স্তব`
- [ ] `examination-of-conscience` — Evening Examination of Conscience · `সান্ধ্য আত্মপরীক্ষা`
- [ ] `spiritual-communion` — Act of Spiritual Communion · `আধ্যাত্মিক খ্রিস্টপ্রসাদ গ্রহণ`
- [ ] `anima-christi` — Anima Christi (Soul of Christ) · `খ্রিস্টের আত্মা (আনিমা খ্রিস্তি)`

## Phase 3 — Marian & Rosary Prayers (6)

- [ ] `angelus` — The Angelus · `দূতের বন্দনা (Dutar Bandana)`
- [ ] `regina-caeli` — Regina Caeli (Queen of Heaven) · `স্বর্গের রাণী (রেজিনা চেলি)`
- [ ] `salve-regina` — Salve Regina (Hail, Holy Queen) · `ত্রাতার জয় (Trittar Joy)`
- [ ] `fatima-prayer` — Fatima Prayer (O My Jesus) · `ফাতিমা প্রার্থনা (হে আমার যিশু)`
- [ ] `memorare` — The Memorare · `স্মরণ করো (মেমোরারে)`
- [ ] `st-michael` — Prayer to St. Michael the Archangel · `প্রধান দূত মিখাইলের প্রার্থনা`

## Phase 4 — Canticles, Seasonal & Devotions (7)

- [ ] `come-holy-spirit` — Come, Holy Spirit · `এসো, হে পবিত্র আত্মা`
- [ ] `divine-mercy-chaplet` — Chaplet of Divine Mercy · `দিব্য করুণার জপমালা`
- [ ] `benedictus` — Benedictus (Canticle of Zechariah) · `বেনেদিক্তুস (যাকারিয়ের স্তুতিগীত)`
- [ ] `magnificat` — Magnificat (Canticle of Mary) · `মাগনিফিকাত (মা মারিয়ার স্তুতিগীত)`
- [ ] `nunc-dimittis` — Nunc Dimittis (Canticle of Simeon) · `নুঙ্ক দিমিত্তিস (সিমিওনের স্তুতিগীত)`
- [ ] `o-antiphons` — The O Antiphons (Dec 17–23) · `‘ও’ প্রতিগীত (১৭–২৩ ডিসেম্বর)`
- [ ] `te-deum` — Te Deum (Hymn of Thanksgiving) · `তে দেউম (তোমাকে স্তুতি করি)`

## Phase 5 — Long Devotions & Litanies (4)

- [ ] `stations-of-the-cross` — Stations of the Cross · `ক্রুশের পথ (১৪টি স্থান)`
- [ ] `litany-of-loreto` — Litany of Loreto (Blessed Virgin Mary) · `মা মারিয়ার স্তুতিমালা (লরেতোর স্তুতিমালা)`
- [ ] `litany-of-sacred-heart` — Litany of the Sacred Heart of Jesus · `যিশুর পবিত্র হৃদয়ের স্তুতিমালা`
- [ ] `litany-of-saints` — Litany of the Saints (Short Form) · `সাধুদের স্তুতিমালা (সংক্ষিপ্ত)`

---

## Workflow Per Phase
1. Paste exact Bangla text from *ভক্তিপুষ্প* for the prayers in the current phase (or provide image/text source).
2. Update `title_bn`, `summary_bn`, and the `### বাংলা` section of each corresponding `.md` file.
3. Run `npx vitest run src/lib/liturgical/content.test.ts` to verify structure and terminology checks pass.
4. Check off completed items above.
