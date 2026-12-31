import type { ReadingRef } from '../types';

/**
 * Seasonal weekday lectionary citations (Advent, Christmas, Lent, Easter).
 * Follows the Roman Catholic Lectionary for Mass (Ordo Lectionum Missae).
 *
 * Omitted dead keys (never emitted by engine.ts):
 * - ADVENT_3_SAT (always falls on Dec 17–23 -> ADVENT_DEC_17..23)
 * - EASTER_6_THU (always Ascension -> ASCENSION_{A|B|C})
 */
export const LECTIONARY_SEASONAL: Record<string, ReadingRef> = {
	// -------------------------------------------------------------------------
	// 1A. Advent Weekdays (Weeks 1–3, Lectionary 175–191)
	// -------------------------------------------------------------------------
	ADVENT_1_MON: { first: 'Isa 2:1-5', psalm: 'Ps 122:1-9', gospel: 'Matt 8:5-11' },
	ADVENT_1_TUE: { first: 'Isa 11:1-10', psalm: 'Ps 72:1-2, 7-8, 12-13, 17', gospel: 'Luke 10:21-24' },
	ADVENT_1_WED: { first: 'Isa 25:6-10a', psalm: 'Ps 23:1-6', gospel: 'Matt 15:29-37' },
	ADVENT_1_THU: { first: 'Isa 26:1-6', psalm: 'Ps 118:1, 8-9, 19-21, 25-27', gospel: 'Matt 7:21, 24-27' },
	ADVENT_1_FRI: { first: 'Isa 29:17-24', psalm: 'Ps 27:1, 4, 13-14', gospel: 'Matt 9:27-31' },
	ADVENT_1_SAT: { first: 'Isa 30:19-21, 23-26', psalm: 'Ps 147:1-6', gospel: 'Matt 9:35–10:1, 5a, 6-8' },

	ADVENT_2_MON: { first: 'Isa 35:1-10', psalm: 'Ps 85:9-14', gospel: 'Luke 5:17-26' },
	ADVENT_2_TUE: { first: 'Isa 40:1-11', psalm: 'Ps 96:1-3, 10-13', gospel: 'Matt 18:12-14' },
	ADVENT_2_WED: { first: 'Isa 40:25-31', psalm: 'Ps 103:1-4, 8, 10', gospel: 'Matt 11:28-30' },
	ADVENT_2_THU: { first: 'Isa 41:13-20', psalm: 'Ps 145:1, 9-13', gospel: 'Matt 11:11-15' },
	ADVENT_2_FRI: { first: 'Isa 48:17-19', psalm: 'Ps 1:1-4, 6', gospel: 'Matt 11:16-19' },
	ADVENT_2_SAT: { first: 'Sir 48:1-4, 9-11', psalm: 'Ps 80:2-3, 15-16, 18-19', gospel: 'Matt 17:9a, 10-13' },

	ADVENT_3_MON: { first: 'Num 24:2-7, 15-17a', psalm: 'Ps 25:4-9', gospel: 'Matt 21:23-27' },
	ADVENT_3_TUE: { first: 'Zeph 3:1-2, 9-13', psalm: 'Ps 34:2-3, 6-7, 17-19, 23', gospel: 'Matt 21:28-32' },
	ADVENT_3_WED: { first: 'Isa 45:6c-8, 18, 21c-25', psalm: 'Ps 85:9-14', gospel: 'Luke 7:18b-23' },
	ADVENT_3_THU: { first: 'Isa 54:1-10', psalm: 'Ps 30:2, 4-6, 11-13', gospel: 'Luke 7:24-30' },
	ADVENT_3_FRI: { first: 'Isa 56:1-3a, 6-8', psalm: 'Ps 67:2-3, 5, 7-8', gospel: 'John 5:33-36' },

	// -------------------------------------------------------------------------
	// 1B. Christmas Weekdays (Octave, Before & After Epiphany; Lectionary 202–208, 212–217)
	// -------------------------------------------------------------------------
	CHRISTMAS_12_29: { first: '1 John 2:3-11', psalm: 'Ps 96:1-3, 5-6', gospel: 'Luke 2:22-35' },
	CHRISTMAS_12_30: { first: '1 John 2:12-17', psalm: 'Ps 96:7-10', gospel: 'Luke 2:36-40' },
	CHRISTMAS_12_31: { first: '1 John 2:18-21', psalm: 'Ps 96:1-2, 11-13', gospel: 'John 1:1-18' },

	CHRISTMAS_01_02: { first: '1 John 2:22-28', psalm: 'Ps 98:1-4', gospel: 'John 1:19-28' },
	CHRISTMAS_01_03: { first: '1 John 2:29–3:6', psalm: 'Ps 98:1, 3-6', gospel: 'John 1:29-34' },
	CHRISTMAS_01_04: { first: '1 John 3:7-10', psalm: 'Ps 98:1, 7-9', gospel: 'John 1:35-42' },
	CHRISTMAS_01_05: { first: '1 John 3:11-21', psalm: 'Ps 100:1-5', gospel: 'John 1:43-51' },

	CHRISTMAS_01_07: { first: '1 John 3:22–4:6', psalm: 'Ps 2:7-8, 10-12', gospel: 'Matt 4:12-17, 23-25' },
	CHRISTMAS_01_08: { first: '1 John 4:7-10', psalm: 'Ps 72:1-4, 7-8', gospel: 'Mark 6:34-44' },
	CHRISTMAS_01_09: { first: '1 John 4:11-18', psalm: 'Ps 72:1-2, 10, 12-13', gospel: 'Mark 6:45-52' },
	CHRISTMAS_01_10: { first: '1 John 4:19–5:4', psalm: 'Ps 72:1-2, 14-15, 17', gospel: 'Luke 4:14-22a' },
	CHRISTMAS_01_11: { first: '1 John 5:5-13', psalm: 'Ps 147:12-15, 19-20', gospel: 'Luke 5:12-16' },
	CHRISTMAS_01_12: { first: '1 John 5:14-21', psalm: 'Ps 149:1-6, 9', gospel: 'John 3:22-30' },

	// -------------------------------------------------------------------------
	// 1C. Lent Weekdays — Part 1: Week 0 & Weeks 1–2 (Lectionary 220–235)
	// -------------------------------------------------------------------------
	LENT_0_THU: { first: 'Deut 30:15-20', psalm: 'Ps 1:1-4, 6', gospel: 'Luke 9:22-25' },
	LENT_0_FRI: { first: 'Isa 58:1-9a', psalm: 'Ps 51:3-6, 18-19', gospel: 'Matt 9:14-15' },
	LENT_0_SAT: { first: 'Isa 58:9b-14', psalm: 'Ps 86:1-6', gospel: 'Luke 5:27-32' },

	LENT_1_MON: { first: 'Lev 19:1-2, 11-18', psalm: 'Ps 19:8-10, 15', gospel: 'Matt 25:31-46' },
	LENT_1_TUE: { first: 'Isa 55:10-11', psalm: 'Ps 34:4-7, 16-19', gospel: 'Matt 6:7-15' },
	LENT_1_WED: { first: 'Jonah 3:1-10', psalm: 'Ps 51:3-4, 12-13, 18-19', gospel: 'Luke 11:29-32' },
	LENT_1_THU: { first: 'Esth C:12, 14-16, 23-25', psalm: 'Ps 138:1-3, 7-8', gospel: 'Matt 7:7-12' },
	LENT_1_FRI: { first: 'Ezek 18:21-28', psalm: 'Ps 130:1-8', gospel: 'Matt 5:20-26' },
	LENT_1_SAT: { first: 'Deut 26:16-19', psalm: 'Ps 119:1-2, 4-5, 7-8', gospel: 'Matt 5:43-48' },

	LENT_2_MON: { first: 'Dan 9:4b-10', psalm: 'Ps 79:8-9, 11, 13', gospel: 'Luke 6:36-38' },
	LENT_2_TUE: { first: 'Isa 1:10, 16-20', psalm: 'Ps 50:8-9, 16-17, 21, 23', gospel: 'Matt 23:1-12' },
	LENT_2_WED: { first: 'Jer 18:18-20', psalm: 'Ps 31:5-6, 14-16', gospel: 'Matt 20:17-28' },
	LENT_2_THU: { first: 'Jer 17:5-10', psalm: 'Ps 1:1-4, 6', gospel: 'Luke 16:19-31' },
	LENT_2_FRI: { first: 'Gen 37:3-4, 12-13a, 17b-28a', psalm: 'Ps 105:16-21', gospel: 'Matt 21:33-43, 45-46' },
	LENT_2_SAT: { first: 'Mic 7:14-15, 18-20', psalm: 'Ps 103:1-4, 9-12', gospel: 'Luke 15:1-3, 11-32' },

	// -------------------------------------------------------------------------
	// 1D. Lent Weekdays — Part 2: Weeks 3–5 (Lectionary 237–256)
	// -------------------------------------------------------------------------
	LENT_3_MON: { first: '2 Kgs 5:1-15ab', psalm: 'Ps 42:2-3; 43:3-4', gospel: 'Luke 4:24-30' },
	LENT_3_TUE: { first: 'Dan 3:25, 34-43', psalm: 'Ps 25:4-9', gospel: 'Matt 18:21-35' },
	LENT_3_WED: { first: 'Deut 4:1, 5-9', psalm: 'Ps 147:12-13, 15-16, 19-20', gospel: 'Matt 5:17-19' },
	LENT_3_THU: { first: 'Jer 7:23-28', psalm: 'Ps 95:1-2, 6-9', gospel: 'Luke 11:14-23' },
	LENT_3_FRI: { first: 'Hos 14:2-10', psalm: 'Ps 81:6-11, 14, 17', gospel: 'Mark 12:28-34' },
	LENT_3_SAT: { first: 'Hos 6:1-6', psalm: 'Ps 51:3-4, 18-21', gospel: 'Luke 18:9-14' },

	LENT_4_MON: { first: 'Isa 65:17-21', psalm: 'Ps 30:2, 4-6, 11-13', gospel: 'John 4:43-54' },
	LENT_4_TUE: { first: 'Ezek 47:1-9, 12', psalm: 'Ps 46:2-3, 5-6, 8-9', gospel: 'John 5:1-16' },
	LENT_4_WED: { first: 'Isa 49:8-15', psalm: 'Ps 145:8-9, 13-14, 17-18', gospel: 'John 5:17-30' },
	LENT_4_THU: { first: 'Exod 32:7-14', psalm: 'Ps 106:19-23', gospel: 'John 5:31-47' },
	LENT_4_FRI: { first: 'Wis 2:1a, 12-22', psalm: 'Ps 34:17-21, 23', gospel: 'John 7:1-2, 10, 25-30' },
	LENT_4_SAT: { first: 'Jer 11:18-20', psalm: 'Ps 7:2-3, 9-12', gospel: 'John 7:40-53' },

	LENT_5_MON: { first: 'Dan 13:1-9, 15-17, 19-30, 33-62', psalm: 'Ps 23:1-6', gospel: 'John 8:1-11' },
	LENT_5_TUE: { first: 'Num 21:4-9', psalm: 'Ps 102:2-3, 16-21', gospel: 'John 8:21-30' },
	LENT_5_WED: { first: 'Dan 3:14-20, 91-92, 95', psalm: 'Dan 3:52-56', gospel: 'John 8:31-42' },
	LENT_5_THU: { first: 'Gen 17:3-9', psalm: 'Ps 105:4-9', gospel: 'John 8:51-59' },
	LENT_5_FRI: { first: 'Jer 20:10-13', psalm: 'Ps 18:2-7', gospel: 'John 10:31-42' },
	LENT_5_SAT: { first: 'Ezek 37:21-28', psalm: 'Jer 31:10-13', gospel: 'John 11:45-56' },

	// -------------------------------------------------------------------------
	// 1E. Easter Weekdays — Part 1: Weeks 2–4 (Lectionary 267–284)
	// -------------------------------------------------------------------------
	EASTER_2_MON: { first: 'Acts 4:23-31', psalm: 'Ps 2:1-9', gospel: 'John 3:1-8' },
	EASTER_2_TUE: { first: 'Acts 4:32-37', psalm: 'Ps 93:1-2, 5', gospel: 'John 3:7b-15' },
	EASTER_2_WED: { first: 'Acts 5:17-26', psalm: 'Ps 34:2-9', gospel: 'John 3:16-21' },
	EASTER_2_THU: { first: 'Acts 5:27-33', psalm: 'Ps 34:2, 9, 17-20', gospel: 'John 3:31-36' },
	EASTER_2_FRI: { first: 'Acts 5:34-42', psalm: 'Ps 27:1, 4, 13-14', gospel: 'John 6:1-15' },
	EASTER_2_SAT: { first: 'Acts 6:1-7', psalm: 'Ps 33:1-2, 4-5, 18-19', gospel: 'John 6:16-21' },

	EASTER_3_MON: { first: 'Acts 6:8-15', psalm: 'Ps 119:23-24, 26-27, 29-30', gospel: 'John 6:22-29' },
	EASTER_3_TUE: { first: 'Acts 7:51–8:1a', psalm: 'Ps 31:3-4, 6-8, 17, 21', gospel: 'John 6:30-35' },
	EASTER_3_WED: { first: 'Acts 8:1b-8', psalm: 'Ps 66:1-7', gospel: 'John 6:35-40' },
	EASTER_3_THU: { first: 'Acts 8:26-40', psalm: 'Ps 66:8-9, 16-17, 20', gospel: 'John 6:44-51' },
	EASTER_3_FRI: { first: 'Acts 9:1-20', psalm: 'Ps 117:1-2', gospel: 'John 6:52-59' },
	EASTER_3_SAT: { first: 'Acts 9:31-42', psalm: 'Ps 116:12-17', gospel: 'John 6:60-69' },

	EASTER_4_MON: { first: 'Acts 11:1-18', psalm: 'Ps 42:2-3; 43:3-4', gospel: 'John 10:1-10' },
	EASTER_4_TUE: { first: 'Acts 11:19-26', psalm: 'Ps 87:1-7', gospel: 'John 10:22-30' },
	EASTER_4_WED: { first: 'Acts 12:24–13:5a', psalm: 'Ps 67:2-3, 5-6, 8', gospel: 'John 12:44-50' },
	EASTER_4_THU: { first: 'Acts 13:13-25', psalm: 'Ps 89:2-3, 21-22, 25, 27', gospel: 'John 13:16-20' },
	EASTER_4_FRI: { first: 'Acts 13:26-33', psalm: 'Ps 2:6-11', gospel: 'John 14:1-6' },
	EASTER_4_SAT: { first: 'Acts 13:44-52', psalm: 'Ps 98:1-4', gospel: 'John 14:7-14' },

	// -------------------------------------------------------------------------
	// 1F. Easter Weekdays — Part 2: Weeks 5–7 (Lectionary 285–302)
	// -------------------------------------------------------------------------
	EASTER_5_MON: { first: 'Acts 14:5-18', psalm: 'Ps 115:1-4, 15-16', gospel: 'John 14:21-26' },
	EASTER_5_TUE: { first: 'Acts 14:19-28', psalm: 'Ps 145:10-13, 21', gospel: 'John 14:27-31a' },
	EASTER_5_WED: { first: 'Acts 15:1-6', psalm: 'Ps 122:1-5', gospel: 'John 15:1-8' },
	EASTER_5_THU: { first: 'Acts 15:7-21', psalm: 'Ps 96:1-3, 10', gospel: 'John 15:9-11' },
	EASTER_5_FRI: { first: 'Acts 15:22-31', psalm: 'Ps 57:8-12', gospel: 'John 15:12-17' },
	EASTER_5_SAT: { first: 'Acts 16:1-10', psalm: 'Ps 100:1-3, 5', gospel: 'John 15:18-21' },

	EASTER_6_MON: { first: 'Acts 16:11-15', psalm: 'Ps 149:1-6, 9', gospel: 'John 15:26–16:4a' },
	EASTER_6_TUE: { first: 'Acts 16:22-34', psalm: 'Ps 138:1-3, 7-8', gospel: 'John 16:5-11' },
	EASTER_6_WED: { first: 'Acts 17:15, 22–18:1', psalm: 'Ps 148:1-2, 11-14', gospel: 'John 16:12-15' },
	EASTER_6_FRI: { first: 'Acts 18:9-18', psalm: 'Ps 47:2-7', gospel: 'John 16:20-23' },
	EASTER_6_SAT: { first: 'Acts 18:23-28', psalm: 'Ps 47:2-3, 8-10', gospel: 'John 16:23b-28' },

	EASTER_7_MON: { first: 'Acts 19:1-8', psalm: 'Ps 68:2-7', gospel: 'John 16:29-33' },
	EASTER_7_TUE: { first: 'Acts 20:17-27', psalm: 'Ps 68:10-11, 20-21', gospel: 'John 17:1-11a' },
	EASTER_7_WED: { first: 'Acts 20:28-38', psalm: 'Ps 68:29-30, 33-36', gospel: 'John 17:11b-19' },
	EASTER_7_THU: { first: 'Acts 22:30; 23:6-11', psalm: 'Ps 16:1-2, 5, 7-11', gospel: 'John 17:20-26' },
	EASTER_7_FRI: { first: 'Acts 25:13b-21', psalm: 'Ps 103:1-2, 11-12, 19-20', gospel: 'John 21:15-19' },
	EASTER_7_SAT: { first: 'Acts 28:16-20, 30-31', psalm: 'Ps 11:4-5, 7', gospel: 'John 21:20-25' }
};
