import type { ReadingRef } from '../types';

/**
 * Ordinary Time weekday lectionary citations — Year I (odd calendar years).
 * Follows the Roman Catholic Lectionary for Mass (Ordo Lectionum Missae, nos. 305–508).
 *
 * Keys match engine.ts: ORD_{1..34}_{MON..SAT}_I
 */
export const LECTIONARY_ORDINARY_I: Record<string, ReadingRef> = {
	// -------------------------------------------------------------------------
	// 2A. Weeks 1–6 (Lectionary 305–340)
	// -------------------------------------------------------------------------
	ORD_1_MON_I: { first: 'Heb 1:1-6', psalm: 'Ps 97:1-2, 6-7, 9', gospel: 'Mark 1:14-20' },
	ORD_1_TUE_I: { first: 'Heb 2:5-12', psalm: 'Ps 8:2, 5-9', gospel: 'Mark 1:21-28' },
	ORD_1_WED_I: { first: 'Heb 2:14-18', psalm: 'Ps 105:1-4, 6-9', gospel: 'Mark 1:29-39' },
	ORD_1_THU_I: { first: 'Heb 3:7-14', psalm: 'Ps 95:6-11', gospel: 'Mark 1:40-45' },
	ORD_1_FRI_I: { first: 'Heb 4:1-5, 11', psalm: 'Ps 78:3-4, 6-8', gospel: 'Mark 2:1-12' },
	ORD_1_SAT_I: { first: 'Heb 4:12-16', psalm: 'Ps 19:8-10, 15', gospel: 'Mark 2:13-17' },

	ORD_2_MON_I: { first: 'Heb 5:1-10', psalm: 'Ps 110:1-4', gospel: 'Mark 2:18-22' },
	ORD_2_TUE_I: { first: 'Heb 6:10-20', psalm: 'Ps 111:1-2, 4-5, 9-10', gospel: 'Mark 2:23-28' },
	ORD_2_WED_I: { first: 'Heb 7:1-3, 15-17', psalm: 'Ps 110:1-4', gospel: 'Mark 3:1-6' },
	ORD_2_THU_I: { first: 'Heb 7:25–8:6', psalm: 'Ps 40:7-10, 17', gospel: 'Mark 3:7-12' },
	ORD_2_FRI_I: { first: 'Heb 8:6-13', psalm: 'Ps 85:8, 10-14', gospel: 'Mark 3:13-19' },
	ORD_2_SAT_I: { first: 'Heb 9:2-3, 11-14', psalm: 'Ps 47:2-3, 6-9', gospel: 'Mark 3:20-21' },

	ORD_3_MON_I: { first: 'Heb 9:15, 24-28', psalm: 'Ps 98:1-6', gospel: 'Mark 3:22-30' },
	ORD_3_TUE_I: { first: 'Heb 10:1-10', psalm: 'Ps 40:2, 4, 7-8, 10-11', gospel: 'Mark 3:31-35' },
	ORD_3_WED_I: { first: 'Heb 10:11-18', psalm: 'Ps 110:1-4', gospel: 'Mark 4:1-20' },
	ORD_3_THU_I: { first: 'Heb 10:19-25', psalm: 'Ps 24:1-6', gospel: 'Mark 4:21-25' },
	ORD_3_FRI_I: { first: 'Heb 10:32-39', psalm: 'Ps 37:3-6, 23-24, 39-40', gospel: 'Mark 4:26-34' },
	ORD_3_SAT_I: { first: 'Heb 11:1-2, 8-19', psalm: 'Luke 1:69-75', gospel: 'Mark 4:35-41' },

	ORD_4_MON_I: { first: 'Heb 11:32-40', psalm: 'Ps 31:20-24', gospel: 'Mark 5:1-20' },
	ORD_4_TUE_I: { first: 'Heb 12:1-4', psalm: 'Ps 22:26-28, 30-32', gospel: 'Mark 5:21-43' },
	ORD_4_WED_I: { first: 'Heb 12:4-7, 11-15', psalm: 'Ps 103:1-2, 13-14, 17-18', gospel: 'Mark 6:1-6' },
	ORD_4_THU_I: { first: 'Heb 12:18-19, 21-24', psalm: 'Ps 48:2-4, 9-11', gospel: 'Mark 6:7-13' },
	ORD_4_FRI_I: { first: 'Heb 13:1-8', psalm: 'Ps 27:1, 3, 5, 8-9', gospel: 'Mark 6:14-29' },
	ORD_4_SAT_I: { first: 'Heb 13:15-17, 20-21', psalm: 'Ps 23:1-6', gospel: 'Mark 6:30-34' },

	ORD_5_MON_I: { first: 'Gen 1:1-19', psalm: 'Ps 104:1-2, 5-6, 10, 12, 24, 35', gospel: 'Mark 6:53-56' },
	ORD_5_TUE_I: { first: 'Gen 1:20–2:4a', psalm: 'Ps 8:4-9', gospel: 'Mark 7:1-13' },
	ORD_5_WED_I: { first: 'Gen 2:4b-9, 15-17', psalm: 'Ps 104:1-2, 27-30', gospel: 'Mark 7:14-23' },
	ORD_5_THU_I: { first: 'Gen 2:18-25', psalm: 'Ps 128:1-5', gospel: 'Mark 7:24-30' },
	ORD_5_FRI_I: { first: 'Gen 3:1-8', psalm: 'Ps 32:1-2, 5-7', gospel: 'Mark 7:31-37' },
	ORD_5_SAT_I: { first: 'Gen 3:9-24', psalm: 'Ps 90:2-6, 12-13', gospel: 'Mark 8:1-10' },

	ORD_6_MON_I: { first: 'Gen 4:1-15, 25', psalm: 'Ps 50:1, 8, 16-17, 20-21', gospel: 'Mark 8:11-13' },
	ORD_6_TUE_I: { first: 'Gen 6:5-8; 7:1-5, 10', psalm: 'Ps 29:1-4, 9-10', gospel: 'Mark 8:14-21' },
	ORD_6_WED_I: { first: 'Gen 8:6-13, 20-22', psalm: 'Ps 116:12-15, 18-19', gospel: 'Mark 8:22-26' },
	ORD_6_THU_I: { first: 'Gen 9:1-13', psalm: 'Ps 102:16-23, 29', gospel: 'Mark 8:27-33' },
	ORD_6_FRI_I: { first: 'Gen 11:1-9', psalm: 'Ps 33:10-15', gospel: 'Mark 8:34–9:1' },
	ORD_6_SAT_I: { first: 'Heb 11:1-7', psalm: 'Ps 145:2-5, 10-11', gospel: 'Mark 9:2-13' },

	// -------------------------------------------------------------------------
	// 2B. Weeks 7–12 (Lectionary 341–376)
	// -------------------------------------------------------------------------
	ORD_7_MON_I: { first: 'Sir 1:1-10', psalm: 'Ps 93:1-2, 5', gospel: 'Mark 9:14-29' },
	ORD_7_TUE_I: { first: 'Sir 2:1-11', psalm: 'Ps 37:3-4, 18-19, 27-28, 39-40', gospel: 'Mark 9:30-37' },
	ORD_7_WED_I: { first: 'Sir 4:11-19', psalm: 'Ps 119:165, 168, 171-172, 174-175', gospel: 'Mark 9:38-40' },
	ORD_7_THU_I: { first: 'Sir 5:1-8', psalm: 'Ps 1:1-4, 6', gospel: 'Mark 9:41-50' },
	ORD_7_FRI_I: { first: 'Sir 6:5-17', psalm: 'Ps 119:12, 16, 18, 27, 34-35', gospel: 'Mark 10:1-12' },
	ORD_7_SAT_I: { first: 'Sir 17:1-15', psalm: 'Ps 103:13-18', gospel: 'Mark 10:13-16' },

	ORD_8_MON_I: { first: 'Sir 17:20-24', psalm: 'Ps 32:1-2, 5-7', gospel: 'Mark 10:17-27' },
	ORD_8_TUE_I: { first: 'Sir 35:1-12', psalm: 'Ps 50:5-8, 14, 23', gospel: 'Mark 10:28-31' },
	ORD_8_WED_I: { first: 'Sir 36:1, 4-5a, 10-17', psalm: 'Ps 79:8-9, 11, 13', gospel: 'Mark 10:32-45' },
	ORD_8_THU_I: { first: 'Sir 42:15-25', psalm: 'Ps 33:2-9', gospel: 'Mark 10:46-52' },
	ORD_8_FRI_I: { first: 'Sir 44:1, 9-13', psalm: 'Ps 149:1-6, 9', gospel: 'Mark 11:11-26' },
	ORD_8_SAT_I: { first: 'Sir 51:12cd-20', psalm: 'Ps 19:8-11', gospel: 'Mark 11:27-33' },

	ORD_9_MON_I: { first: 'Tob 1:3; 2:1a-8', psalm: 'Ps 112:1-6', gospel: 'Mark 12:1-12' },
	ORD_9_TUE_I: { first: 'Tob 2:9-14', psalm: 'Ps 112:1-2, 7-9', gospel: 'Mark 12:13-17' },
	ORD_9_WED_I: { first: 'Tob 3:1-11a, 16-17a', psalm: 'Ps 25:2-9', gospel: 'Mark 12:18-27' },
	ORD_9_THU_I: { first: 'Tob 6:10-11; 7:1bcde, 9-17; 8:4-9a', psalm: 'Ps 128:1-5', gospel: 'Mark 12:28-34' },
	ORD_9_FRI_I: { first: 'Tob 11:5-17', psalm: 'Ps 146:1-2, 6-10', gospel: 'Mark 12:35-37' },
	ORD_9_SAT_I: { first: 'Tob 12:1, 5-15, 20', psalm: 'Tob 13:2, 6-8', gospel: 'Mark 12:38-44' },

	ORD_10_MON_I: { first: '2 Cor 1:1-7', psalm: 'Ps 34:2-9', gospel: 'Matt 5:1-12' },
	ORD_10_TUE_I: { first: '2 Cor 1:18-22', psalm: 'Ps 119:129-133, 135', gospel: 'Matt 5:13-16' },
	ORD_10_WED_I: { first: '2 Cor 3:4-11', psalm: 'Ps 99:5-9', gospel: 'Matt 5:17-19' },
	ORD_10_THU_I: { first: '2 Cor 3:15–4:1, 3-6', psalm: 'Ps 85:9-14', gospel: 'Matt 5:20-26' },
	ORD_10_FRI_I: { first: '2 Cor 4:7-15', psalm: 'Ps 116:10-11, 15-18', gospel: 'Matt 5:27-32' },
	ORD_10_SAT_I: { first: '2 Cor 5:14-21', psalm: 'Ps 103:1-4, 9-12', gospel: 'Matt 5:33-37' },

	ORD_11_MON_I: { first: '2 Cor 6:1-10', psalm: 'Ps 98:1-4', gospel: 'Matt 5:38-42' },
	ORD_11_TUE_I: { first: '2 Cor 8:1-9', psalm: 'Ps 146:2, 5-9', gospel: 'Matt 5:43-48' },
	ORD_11_WED_I: { first: '2 Cor 9:6-11', psalm: 'Ps 112:1-4, 9', gospel: 'Matt 6:1-6, 16-18' },
	ORD_11_THU_I: { first: '2 Cor 11:1-11', psalm: 'Ps 111:1-4, 7-8', gospel: 'Matt 6:7-15' },
	ORD_11_FRI_I: { first: '2 Cor 11:18, 21-30', psalm: 'Ps 34:2-7', gospel: 'Matt 6:19-23' },
	ORD_11_SAT_I: { first: '2 Cor 12:1-10', psalm: 'Ps 34:8-13', gospel: 'Matt 6:24-34' },

	ORD_12_MON_I: { first: 'Gen 12:1-9', psalm: 'Ps 33:12-13, 18-20, 22', gospel: 'Matt 7:1-5' },
	ORD_12_TUE_I: { first: 'Gen 13:2, 5-18', psalm: 'Ps 15:2-5', gospel: 'Matt 7:6, 12-14' },
	ORD_12_WED_I: { first: 'Gen 15:1-12, 17-18', psalm: 'Ps 105:1-4, 6-9', gospel: 'Matt 7:15-20' },
	ORD_12_THU_I: { first: 'Gen 16:1-12, 15-16', psalm: 'Ps 106:1-5', gospel: 'Matt 7:21-29' },
	ORD_12_FRI_I: { first: 'Gen 17:1, 9-10, 15-22', psalm: 'Ps 128:1-5', gospel: 'Matt 8:1-4' },
	ORD_12_SAT_I: { first: 'Gen 18:1-15', psalm: 'Luke 1:46-50, 53-55', gospel: 'Matt 8:5-17' },

	// -------------------------------------------------------------------------
	// 2C. Weeks 13–18 (Lectionary 377–412)
	// -------------------------------------------------------------------------
	ORD_13_MON_I: { first: 'Gen 18:16-33', psalm: 'Ps 103:1-4, 8-11', gospel: 'Matt 8:18-22' },
	ORD_13_TUE_I: { first: 'Gen 19:15-29', psalm: 'Ps 26:2-3, 9-12', gospel: 'Matt 8:23-27' },
	ORD_13_WED_I: { first: 'Gen 21:5, 8-20a', psalm: 'Ps 34:7-8, 10-13', gospel: 'Matt 8:28-34' },
	ORD_13_THU_I: { first: 'Gen 22:1b-19', psalm: 'Ps 115:1-6, 8-9', gospel: 'Matt 9:1-8' },
	ORD_13_FRI_I: { first: 'Gen 23:1-4, 19; 24:1-8, 62-67', psalm: 'Ps 106:1-5', gospel: 'Matt 9:9-13' },
	ORD_13_SAT_I: { first: 'Gen 27:1-5, 15-29', psalm: 'Ps 135:1-6', gospel: 'Matt 9:14-17' },

	ORD_14_MON_I: { first: 'Gen 28:10-22a', psalm: 'Ps 91:1-4, 14-15', gospel: 'Matt 9:18-26' },
	ORD_14_TUE_I: { first: 'Gen 32:23-33', psalm: 'Ps 17:1-3, 6-8, 15', gospel: 'Matt 9:32-38' },
	ORD_14_WED_I: { first: 'Gen 41:55-57; 42:5-7a, 17-24a', psalm: 'Ps 33:2-3, 10-11, 18-19', gospel: 'Matt 10:1-7' },
	ORD_14_THU_I: { first: 'Gen 44:18-21, 23b-29; 45:1-5', psalm: 'Ps 105:16-21', gospel: 'Matt 10:7-15' },
	ORD_14_FRI_I: { first: 'Gen 46:1-7, 28-30', psalm: 'Ps 37:3-4, 18-19, 27-28, 39-40', gospel: 'Matt 10:16-23' },
	ORD_14_SAT_I: { first: 'Gen 49:29-32; 50:15-26a', psalm: 'Ps 105:1-4, 6-7', gospel: 'Matt 10:24-33' },

	ORD_15_MON_I: { first: 'Exod 1:8-14, 22', psalm: 'Ps 124:1-8', gospel: 'Matt 10:34–11:1' },
	ORD_15_TUE_I: { first: 'Exod 2:1-15a', psalm: 'Ps 69:3, 14, 30-31, 33-34', gospel: 'Matt 11:20-24' },
	ORD_15_WED_I: { first: 'Exod 3:1-6, 9-12', psalm: 'Ps 103:1-4, 6-7', gospel: 'Matt 11:25-27' },
	ORD_15_THU_I: { first: 'Exod 3:13-20', psalm: 'Ps 105:1, 5, 8-9, 24-27', gospel: 'Matt 11:28-30' },
	ORD_15_FRI_I: { first: 'Exod 11:10–12:14', psalm: 'Ps 116:12-13, 15-18', gospel: 'Matt 12:1-8' },
	ORD_15_SAT_I: { first: 'Exod 12:37-42', psalm: 'Ps 136:1, 23-24, 10-15', gospel: 'Matt 12:14-21' },

	ORD_16_MON_I: { first: 'Exod 14:5-18', psalm: 'Exod 15:1-6', gospel: 'Matt 12:38-42' },
	ORD_16_TUE_I: { first: 'Exod 14:21–15:1', psalm: 'Exod 15:8-10, 12, 17', gospel: 'Matt 12:46-50' },
	ORD_16_WED_I: { first: 'Exod 16:1-5, 9-15', psalm: 'Ps 78:18-19, 23-28', gospel: 'Matt 13:1-9' },
	ORD_16_THU_I: { first: 'Exod 19:1-2, 9-11, 16-20b', psalm: 'Dan 3:52-56', gospel: 'Matt 13:10-17' },
	ORD_16_FRI_I: { first: 'Exod 20:1-17', psalm: 'Ps 19:8-11', gospel: 'Matt 13:18-23' },
	ORD_16_SAT_I: { first: 'Exod 24:3-8', psalm: 'Ps 50:1-2, 5-6, 14-15', gospel: 'Matt 13:24-30' },

	ORD_17_MON_I: { first: 'Exod 32:15-24, 30-34', psalm: 'Ps 106:19-23', gospel: 'Matt 13:31-35' },
	ORD_17_TUE_I: { first: 'Exod 33:7-11; 34:5b-9, 28', psalm: 'Ps 103:6-13', gospel: 'Matt 13:36-43' },
	ORD_17_WED_I: { first: 'Exod 34:29-35', psalm: 'Ps 99:5-7, 9', gospel: 'Matt 13:44-46' },
	ORD_17_THU_I: { first: 'Exod 40:16-21, 34-38', psalm: 'Ps 84:3-6, 8, 11', gospel: 'Matt 13:47-53' },
	ORD_17_FRI_I: { first: 'Lev 23:1, 4-11, 15-16, 27, 34b-37', psalm: 'Ps 81:3-6, 10-11', gospel: 'Matt 13:54-58' },
	ORD_17_SAT_I: { first: 'Lev 25:1, 8-17', psalm: 'Ps 67:2-3, 5, 7-8', gospel: 'Matt 14:1-12' },

	ORD_18_MON_I: { first: 'Num 11:4b-15', psalm: 'Ps 81:12-17', gospel: 'Matt 14:13-21' },
	ORD_18_TUE_I: { first: 'Num 12:1-13', psalm: 'Ps 51:3-7, 12-13', gospel: 'Matt 14:22-36' },
	ORD_18_WED_I: { first: 'Num 13:1-2, 25–14:1, 26a-29a, 34-35', psalm: 'Ps 106:6-7, 13-14, 21-23', gospel: 'Matt 15:21-28' },
	ORD_18_THU_I: { first: 'Num 20:1-13', psalm: 'Ps 95:1-2, 6-9', gospel: 'Matt 16:13-23' },
	ORD_18_FRI_I: { first: 'Deut 4:32-40', psalm: 'Ps 77:12-16, 21', gospel: 'Matt 16:24-28' },
	ORD_18_SAT_I: { first: 'Deut 6:4-13', psalm: 'Ps 18:2-4, 47, 51', gospel: 'Matt 17:14-20' },

	// -------------------------------------------------------------------------
	// 2D. Weeks 19–24 (Lectionary 413–448)
	// -------------------------------------------------------------------------
	ORD_19_MON_I: { first: 'Deut 10:12-22', psalm: 'Ps 147:12-15, 19-20', gospel: 'Matt 17:22-27' },
	ORD_19_TUE_I: { first: 'Deut 31:1-8', psalm: 'Deut 32:3-4, 7-9, 12', gospel: 'Matt 18:1-5, 10, 12-14' },
	ORD_19_WED_I: { first: 'Deut 34:1-12', psalm: 'Ps 66:1-3, 5, 8, 16-17', gospel: 'Matt 18:15-20' },
	ORD_19_THU_I: { first: 'Josh 3:7-10a, 11, 13-17', psalm: 'Ps 114:1-6', gospel: 'Matt 18:21–19:1' },
	ORD_19_FRI_I: { first: 'Josh 24:1-13', psalm: 'Ps 136:1-3, 16-18, 21-22, 24', gospel: 'Matt 19:3-12' },
	ORD_19_SAT_I: { first: 'Josh 24:14-29', psalm: 'Ps 16:1-2, 5, 7-8, 11', gospel: 'Matt 19:13-15' },

	ORD_20_MON_I: { first: 'Judg 2:11-19', psalm: 'Ps 106:34-37, 39-40, 43-44', gospel: 'Matt 19:16-22' },
	ORD_20_TUE_I: { first: 'Judg 6:11-24a', psalm: 'Ps 85:9, 11-14', gospel: 'Matt 19:23-30' },
	ORD_20_WED_I: { first: 'Judg 9:6-15', psalm: 'Ps 21:2-7', gospel: 'Matt 20:1-16' },
	ORD_20_THU_I: { first: 'Judg 11:29-39a', psalm: 'Ps 40:5, 7-10', gospel: 'Matt 22:1-14' },
	ORD_20_FRI_I: { first: 'Ruth 1:1, 3-6, 14b-16, 22', psalm: 'Ps 146:5-10', gospel: 'Matt 22:34-40' },
	ORD_20_SAT_I: { first: 'Ruth 2:1-3, 8-11; 4:13-17', psalm: 'Ps 128:1-5', gospel: 'Matt 23:1-12' },

	ORD_21_MON_I: { first: '1 Thess 1:1-5, 8b-10', psalm: 'Ps 149:1-6, 9', gospel: 'Matt 23:13-22' },
	ORD_21_TUE_I: { first: '1 Thess 2:1-8', psalm: 'Ps 139:1-6', gospel: 'Matt 23:23-26' },
	ORD_21_WED_I: { first: '1 Thess 2:9-13', psalm: 'Ps 139:7-12', gospel: 'Matt 23:27-32' },
	ORD_21_THU_I: { first: '1 Thess 3:7-13', psalm: 'Ps 90:3-5, 12-14, 17', gospel: 'Matt 24:42-51' },
	ORD_21_FRI_I: { first: '1 Thess 4:1-8', psalm: 'Ps 97:1-2, 5-6, 10-12', gospel: 'Matt 25:1-13' },
	ORD_21_SAT_I: { first: '1 Thess 4:9-11', psalm: 'Ps 98:1, 7-9', gospel: 'Matt 25:14-30' },

	ORD_22_MON_I: { first: '1 Thess 4:13-18', psalm: 'Ps 96:1, 3-5, 11-13', gospel: 'Luke 4:16-30' },
	ORD_22_TUE_I: { first: '1 Thess 5:1-6, 9-11', psalm: 'Ps 27:1, 4, 13-14', gospel: 'Luke 4:31-37' },
	ORD_22_WED_I: { first: 'Col 1:1-8', psalm: 'Ps 52:10-11', gospel: 'Luke 4:38-44' },
	ORD_22_THU_I: { first: 'Col 1:9-14', psalm: 'Ps 98:2-6', gospel: 'Luke 5:1-11' },
	ORD_22_FRI_I: { first: 'Col 1:15-20', psalm: 'Ps 100:1-5', gospel: 'Luke 5:33-39' },
	ORD_22_SAT_I: { first: 'Col 1:21-23', psalm: 'Ps 54:3-4, 6, 8', gospel: 'Luke 6:1-5' },

	ORD_23_MON_I: { first: 'Col 1:24–2:3', psalm: 'Ps 62:6-7, 9', gospel: 'Luke 6:6-11' },
	ORD_23_TUE_I: { first: 'Col 2:6-15', psalm: 'Ps 145:1-2, 8-11', gospel: 'Luke 6:12-19' },
	ORD_23_WED_I: { first: 'Col 3:1-11', psalm: 'Ps 145:2-3, 10-13', gospel: 'Luke 6:20-26' },
	ORD_23_THU_I: { first: 'Col 3:12-17', psalm: 'Ps 150:1-6', gospel: 'Luke 6:27-38' },
	ORD_23_FRI_I: { first: '1 Tim 1:1-2, 12-14', psalm: 'Ps 16:1-2, 5, 7-8, 11', gospel: 'Luke 6:39-42' },
	ORD_23_SAT_I: { first: '1 Tim 1:15-17', psalm: 'Ps 113:1-7', gospel: 'Luke 6:43-49' },

	ORD_24_MON_I: { first: '1 Tim 2:1-8', psalm: 'Ps 28:2, 7-9', gospel: 'Luke 7:1-10' },
	ORD_24_TUE_I: { first: '1 Tim 3:1-13', psalm: 'Ps 101:1-3, 5-6', gospel: 'Luke 7:11-17' },
	ORD_24_WED_I: { first: '1 Tim 3:14-16', psalm: 'Ps 111:1-6', gospel: 'Luke 7:31-35' },
	ORD_24_THU_I: { first: '1 Tim 4:12-16', psalm: 'Ps 111:7-10', gospel: 'Luke 7:36-50' },
	ORD_24_FRI_I: { first: '1 Tim 6:2c-12', psalm: 'Ps 49:6-10, 17-20', gospel: 'Luke 8:1-3' },
	ORD_24_SAT_I: { first: '1 Tim 6:13-16', psalm: 'Ps 100:1-5', gospel: 'Luke 8:4-15' },

	// -------------------------------------------------------------------------
	// 2E. Weeks 25–30 (Lectionary 449–484)
	// -------------------------------------------------------------------------
	ORD_25_MON_I: { first: 'Ezra 1:1-6', psalm: 'Ps 126:1-6', gospel: 'Luke 8:16-18' },
	ORD_25_TUE_I: { first: 'Ezra 6:7-8, 12b, 14-20', psalm: 'Ps 122:1-5', gospel: 'Luke 8:19-21' },
	ORD_25_WED_I: { first: 'Ezra 9:5-9', psalm: 'Tob 13:2-4, 7-8', gospel: 'Luke 9:1-6' },
	ORD_25_THU_I: { first: 'Hag 1:1-8', psalm: 'Ps 149:1-6, 9', gospel: 'Luke 9:7-9' },
	ORD_25_FRI_I: { first: 'Hag 2:1-9', psalm: 'Ps 43:1-4', gospel: 'Luke 9:18-22' },
	ORD_25_SAT_I: { first: 'Zech 2:5-9, 14-15a', psalm: 'Jer 31:10-13', gospel: 'Luke 9:43b-45' },

	ORD_26_MON_I: { first: 'Zech 8:1-8', psalm: 'Ps 102:16-23, 29', gospel: 'Luke 9:46-50' },
	ORD_26_TUE_I: { first: 'Zech 8:20-23', psalm: 'Ps 87:1-7', gospel: 'Luke 9:51-56' },
	ORD_26_WED_I: { first: 'Neh 2:1-8', psalm: 'Ps 137:1-6', gospel: 'Luke 9:57-62' },
	ORD_26_THU_I: { first: 'Neh 8:1-4a, 5-6, 7b-12', psalm: 'Ps 19:8-11', gospel: 'Luke 10:1-12' },
	ORD_26_FRI_I: { first: 'Bar 1:15-22', psalm: 'Ps 79:1-5, 8-9', gospel: 'Luke 10:13-16' },
	ORD_26_SAT_I: { first: 'Bar 4:5-12, 27-29', psalm: 'Ps 69:33-37', gospel: 'Luke 10:17-24' },

	ORD_27_MON_I: { first: 'Jonah 1:1–2:2, 11', psalm: 'Jonah 2:3-5, 8', gospel: 'Luke 10:25-37' },
	ORD_27_TUE_I: { first: 'Jonah 3:1-10', psalm: 'Ps 130:1-4, 7-8', gospel: 'Luke 10:38-42' },
	ORD_27_WED_I: { first: 'Jonah 4:1-11', psalm: 'Ps 86:3-6, 9-10', gospel: 'Luke 11:1-4' },
	ORD_27_THU_I: { first: 'Mal 3:13-20b', psalm: 'Ps 1:1-4, 6', gospel: 'Luke 11:5-13' },
	ORD_27_FRI_I: { first: 'Joel 1:13-15; 2:1-2', psalm: 'Ps 9:2-3, 6, 8-9, 16', gospel: 'Luke 11:15-26' },
	ORD_27_SAT_I: { first: 'Joel 4:12-21', psalm: 'Ps 97:1-2, 5-6, 11-12', gospel: 'Luke 11:27-28' },

	ORD_28_MON_I: { first: 'Rom 1:1-7', psalm: 'Ps 98:1-4', gospel: 'Luke 11:29-32' },
	ORD_28_TUE_I: { first: 'Rom 1:16-25', psalm: 'Ps 19:2-5', gospel: 'Luke 11:37-41' },
	ORD_28_WED_I: { first: 'Rom 2:1-11', psalm: 'Ps 62:2-3, 6-7, 9', gospel: 'Luke 11:42-46' },
	ORD_28_THU_I: { first: 'Rom 3:21-30', psalm: 'Ps 130:1-6', gospel: 'Luke 11:47-54' },
	ORD_28_FRI_I: { first: 'Rom 4:1-8', psalm: 'Ps 32:1-2, 5, 11', gospel: 'Luke 12:1-7' },
	ORD_28_SAT_I: { first: 'Rom 4:13, 16-18', psalm: 'Ps 105:6-9, 42-43', gospel: 'Luke 12:8-12' },

	ORD_29_MON_I: { first: 'Rom 4:20-25', psalm: 'Luke 1:69-75', gospel: 'Luke 12:13-21' },
	ORD_29_TUE_I: { first: 'Rom 5:12, 15b, 17-19, 20b-21', psalm: 'Ps 40:7-10, 17', gospel: 'Luke 12:35-38' },
	ORD_29_WED_I: { first: 'Rom 6:12-18', psalm: 'Ps 124:1-8', gospel: 'Luke 12:39-48' },
	ORD_29_THU_I: { first: 'Rom 6:19-23', psalm: 'Ps 1:1-4, 6', gospel: 'Luke 12:49-53' },
	ORD_29_FRI_I: { first: 'Rom 7:18-25a', psalm: 'Ps 119:66, 68, 76-77, 93-94', gospel: 'Luke 12:54-59' },
	ORD_29_SAT_I: { first: 'Rom 8:1-11', psalm: 'Ps 24:1-6', gospel: 'Luke 13:1-9' },

	ORD_30_MON_I: { first: 'Rom 8:12-17', psalm: 'Ps 68:2, 4, 6-7, 20-21', gospel: 'Luke 13:10-17' },
	ORD_30_TUE_I: { first: 'Rom 8:18-25', psalm: 'Ps 126:1-6', gospel: 'Luke 13:18-21' },
	ORD_30_WED_I: { first: 'Rom 8:26-30', psalm: 'Ps 13:4-6', gospel: 'Luke 13:22-30' },
	ORD_30_THU_I: { first: 'Rom 8:31b-39', psalm: 'Ps 109:21-22, 26-27, 30-31', gospel: 'Luke 13:31-35' },
	ORD_30_FRI_I: { first: 'Rom 9:1-5', psalm: 'Ps 147:12-15, 19-20', gospel: 'Luke 14:1-6' },
	ORD_30_SAT_I: { first: 'Rom 11:1-2a, 11-12, 25-29', psalm: 'Ps 94:12-15, 17-18', gospel: 'Luke 14:1, 7-11' },

	// -------------------------------------------------------------------------
	// 2F. Weeks 31–34 (Lectionary 485–508)
	// -------------------------------------------------------------------------
	ORD_31_MON_I: { first: 'Rom 11:29-36', psalm: 'Ps 69:30-31, 33-34, 36', gospel: 'Luke 14:12-14' },
	ORD_31_TUE_I: { first: 'Rom 12:5-16b', psalm: 'Ps 131:1-3', gospel: 'Luke 14:15-24' },
	ORD_31_WED_I: { first: 'Rom 13:8-10', psalm: 'Ps 112:1-2, 4-5, 9', gospel: 'Luke 14:25-33' },
	ORD_31_THU_I: { first: 'Rom 14:7-12', psalm: 'Ps 27:1, 4, 13-14', gospel: 'Luke 15:1-10' },
	ORD_31_FRI_I: { first: 'Rom 15:14-21', psalm: 'Ps 98:1-4', gospel: 'Luke 16:1-8' },
	ORD_31_SAT_I: { first: 'Rom 16:3-9, 16, 22-27', psalm: 'Ps 145:2-5, 10-11', gospel: 'Luke 16:9-15' },

	ORD_32_MON_I: { first: 'Wis 1:1-7', psalm: 'Ps 139:1-10', gospel: 'Luke 17:1-6' },
	ORD_32_TUE_I: { first: 'Wis 2:23–3:9', psalm: 'Ps 34:2-3, 16-19', gospel: 'Luke 17:7-10' },
	ORD_32_WED_I: { first: 'Wis 6:1-11', psalm: 'Ps 82:3-4, 6-7', gospel: 'Luke 17:11-19' },
	ORD_32_THU_I: { first: 'Wis 7:22b–8:1', psalm: 'Ps 119:89-91, 130, 135, 175', gospel: 'Luke 17:20-25' },
	ORD_32_FRI_I: { first: 'Wis 13:1-9', psalm: 'Ps 19:2-5', gospel: 'Luke 17:26-37' },
	ORD_32_SAT_I: { first: 'Wis 18:14-16; 19:6-9', psalm: 'Ps 105:2-3, 36-37, 42-43', gospel: 'Luke 18:1-8' },

	ORD_33_MON_I: { first: '1 Macc 1:10-15, 41-43, 54-57, 62-63', psalm: 'Ps 119:53, 61, 134, 150, 155, 158', gospel: 'Luke 18:35-43' },
	ORD_33_TUE_I: { first: '2 Macc 6:18-31', psalm: 'Ps 3:2-7', gospel: 'Luke 19:1-10' },
	ORD_33_WED_I: { first: '2 Macc 7:1, 20-31', psalm: 'Ps 17:1, 5-6, 8, 15', gospel: 'Luke 19:11-28' },
	ORD_33_THU_I: { first: '1 Macc 2:15-29', psalm: 'Ps 50:1-2, 5-6, 14-15', gospel: 'Luke 19:41-44' },
	ORD_33_FRI_I: { first: '1 Macc 4:36-37, 52-59', psalm: '1 Chr 29:10-12', gospel: 'Luke 19:45-48' },
	ORD_33_SAT_I: { first: '1 Macc 6:1-13', psalm: 'Ps 9:2-4, 6, 16, 19', gospel: 'Luke 20:27-40' },

	ORD_34_MON_I: { first: 'Dan 1:1-6, 8-20', psalm: 'Dan 3:52-56', gospel: 'Luke 21:1-4' },
	ORD_34_TUE_I: { first: 'Dan 2:31-45', psalm: 'Dan 3:57-61', gospel: 'Luke 21:5-11' },
	ORD_34_WED_I: { first: 'Dan 5:1-6, 13-14, 16-17, 23-28', psalm: 'Dan 3:62-67', gospel: 'Luke 21:12-19' },
	ORD_34_THU_I: { first: 'Dan 6:12-28', psalm: 'Dan 3:68-74', gospel: 'Luke 21:20-28' },
	ORD_34_FRI_I: { first: 'Dan 7:2-14', psalm: 'Dan 3:75-81', gospel: 'Luke 21:29-33' },
	ORD_34_SAT_I: { first: 'Dan 7:15-27', psalm: 'Dan 3:82-87', gospel: 'Luke 21:34-36' }
};
