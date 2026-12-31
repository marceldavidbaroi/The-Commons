import type { ReadingRef } from '../types';

/**
 * Ordinary Time weekday lectionary citations — Year II (even calendar years).
 * Follows the Roman Catholic Lectionary for Mass (Ordo Lectionum Missae, nos. 305–508).
 *
 * Keys match engine.ts: ORD_{1..34}_{MON..SAT}_II
 */
export const LECTIONARY_ORDINARY_II: Record<string, ReadingRef> = {
	// -------------------------------------------------------------------------
	// 3A. Weeks 1–6 (Lectionary 305–340)
	// -------------------------------------------------------------------------
	ORD_1_MON_II: { first: '1 Sam 1:1-8', psalm: 'Ps 116:12-19', gospel: 'Mark 1:14-20' },
	ORD_1_TUE_II: { first: '1 Sam 1:9-20', psalm: '1 Sam 2:1, 4-8', gospel: 'Mark 1:21-28' },
	ORD_1_WED_II: { first: '1 Sam 3:1-10, 19-20', psalm: 'Ps 40:2, 5, 7-10', gospel: 'Mark 1:29-39' },
	ORD_1_THU_II: { first: '1 Sam 4:1-11', psalm: 'Ps 44:10-11, 14-15, 24-25', gospel: 'Mark 1:40-45' },
	ORD_1_FRI_II: { first: '1 Sam 8:4-7, 10-22a', psalm: 'Ps 89:16-19', gospel: 'Mark 2:1-12' },
	ORD_1_SAT_II: { first: '1 Sam 9:1-4, 17-19; 10:1', psalm: 'Ps 21:2-7', gospel: 'Mark 2:13-17' },

	ORD_2_MON_II: { first: '1 Sam 15:16-23', psalm: 'Ps 50:8-9, 16-17, 21, 23', gospel: 'Mark 2:18-22' },
	ORD_2_TUE_II: { first: '1 Sam 16:1-13', psalm: 'Ps 89:20-22, 27-28', gospel: 'Mark 2:23-28' },
	ORD_2_WED_II: { first: '1 Sam 17:32-33, 37, 40-51', psalm: 'Ps 144:1-2, 9-10', gospel: 'Mark 3:1-6' },
	ORD_2_THU_II: { first: '1 Sam 18:6-9; 19:1-7', psalm: 'Ps 56:2-3, 9-13', gospel: 'Mark 3:7-12' },
	ORD_2_FRI_II: { first: '1 Sam 24:3-21', psalm: 'Ps 57:2-4, 6, 11', gospel: 'Mark 3:13-19' },
	ORD_2_SAT_II: { first: '2 Sam 1:1-4, 11-12, 19, 23-27', psalm: 'Ps 80:2-3, 5-7', gospel: 'Mark 3:20-21' },

	ORD_3_MON_II: { first: '2 Sam 5:1-7, 10', psalm: 'Ps 89:20-22, 25-26', gospel: 'Mark 3:22-30' },
	ORD_3_TUE_II: { first: '2 Sam 6:12b-15, 17-19', psalm: 'Ps 24:7-10', gospel: 'Mark 3:31-35' },
	ORD_3_WED_II: { first: '2 Sam 7:4-17', psalm: 'Ps 89:4-5, 27-30', gospel: 'Mark 4:1-20' },
	ORD_3_THU_II: { first: '2 Sam 7:18-19, 24-29', psalm: 'Ps 132:1-5, 11-14', gospel: 'Mark 4:21-25' },
	ORD_3_FRI_II: { first: '2 Sam 11:1-4a, 5-10a, 13-17', psalm: 'Ps 51:3-7, 10-11', gospel: 'Mark 4:26-34' },
	ORD_3_SAT_II: { first: '2 Sam 12:1-7a, 10-17', psalm: 'Ps 51:12-17', gospel: 'Mark 4:35-41' },

	ORD_4_MON_II: { first: '2 Sam 15:13-14, 30; 16:5-13', psalm: 'Ps 3:2-7', gospel: 'Mark 5:1-20' },
	ORD_4_TUE_II: { first: '2 Sam 18:9-10, 14b, 24-25a, 30–19:3', psalm: 'Ps 86:1-6', gospel: 'Mark 5:21-43' },
	ORD_4_WED_II: { first: '2 Sam 24:2, 9-17', psalm: 'Ps 32:1-2, 5-7', gospel: 'Mark 6:1-6' },
	ORD_4_THU_II: { first: '1 Kgs 2:1-4, 10-12', psalm: '1 Chr 29:10-12', gospel: 'Mark 6:7-13' },
	ORD_4_FRI_II: { first: 'Sir 47:2-11', psalm: 'Ps 18:31, 47, 50-51', gospel: 'Mark 6:14-29' },
	ORD_4_SAT_II: { first: '1 Kgs 3:4-13', psalm: 'Ps 119:9-14', gospel: 'Mark 6:30-34' },

	ORD_5_MON_II: { first: '1 Kgs 8:1-7, 9-13', psalm: 'Ps 132:6-10', gospel: 'Mark 6:53-56' },
	ORD_5_TUE_II: { first: '1 Kgs 8:22-23, 27-30', psalm: 'Ps 84:3-5, 10-11', gospel: 'Mark 7:1-13' },
	ORD_5_WED_II: { first: '1 Kgs 10:1-10', psalm: 'Ps 37:5-6, 30-31, 39-40', gospel: 'Mark 7:14-23' },
	ORD_5_THU_II: { first: '1 Kgs 11:4-13', psalm: 'Ps 106:3-4, 35-37, 40', gospel: 'Mark 7:24-30' },
	ORD_5_FRI_II: { first: '1 Kgs 11:29-32; 12:19', psalm: 'Ps 81:10-15', gospel: 'Mark 7:31-37' },
	ORD_5_SAT_II: { first: '1 Kgs 12:26-32; 13:33-34', psalm: 'Ps 106:6-7, 19-22', gospel: 'Mark 8:1-10' },

	ORD_6_MON_II: { first: 'Jas 1:1-11', psalm: 'Ps 119:67-68, 71-72, 75-76', gospel: 'Mark 8:11-13' },
	ORD_6_TUE_II: { first: 'Jas 1:12-18', psalm: 'Ps 94:12-15, 18-19', gospel: 'Mark 8:14-21' },
	ORD_6_WED_II: { first: 'Jas 1:19-27', psalm: 'Ps 15:2-5', gospel: 'Mark 8:22-26' },
	ORD_6_THU_II: { first: 'Jas 2:1-9', psalm: 'Ps 34:2-7', gospel: 'Mark 8:27-33' },
	ORD_6_FRI_II: { first: 'Jas 2:14-24, 26', psalm: 'Ps 112:1-6', gospel: 'Mark 8:34–9:1' },
	ORD_6_SAT_II: { first: 'Jas 3:1-10', psalm: 'Ps 12:2-5, 7-8', gospel: 'Mark 9:2-13' },

	// -------------------------------------------------------------------------
	// 3B. Weeks 7–12 (Lectionary 341–376)
	// -------------------------------------------------------------------------
	ORD_7_MON_II: { first: 'Jas 3:13-18', psalm: 'Ps 19:8-10, 15', gospel: 'Mark 9:14-29' },
	ORD_7_TUE_II: { first: 'Jas 4:1-10', psalm: 'Ps 55:7-11, 23', gospel: 'Mark 9:30-37' },
	ORD_7_WED_II: { first: 'Jas 4:13-17', psalm: 'Ps 49:2-3, 6-11', gospel: 'Mark 9:38-40' },
	ORD_7_THU_II: { first: 'Jas 5:1-6', psalm: 'Ps 49:14-20', gospel: 'Mark 9:41-50' },
	ORD_7_FRI_II: { first: 'Jas 5:9-12', psalm: 'Ps 103:1-4, 8-9, 11-12', gospel: 'Mark 10:1-12' },
	ORD_7_SAT_II: { first: 'Jas 5:13-20', psalm: 'Ps 141:1-3, 8', gospel: 'Mark 10:13-16' },

	ORD_8_MON_II: { first: '1 Pet 1:3-9', psalm: 'Ps 111:1-2, 5-6, 9-10', gospel: 'Mark 10:17-27' },
	ORD_8_TUE_II: { first: '1 Pet 1:10-16', psalm: 'Ps 98:1-4', gospel: 'Mark 10:28-31' },
	ORD_8_WED_II: { first: '1 Pet 1:18-25', psalm: 'Ps 147:12-15, 19-20', gospel: 'Mark 10:32-45' },
	ORD_8_THU_II: { first: '1 Pet 2:2-5, 9-12', psalm: 'Ps 100:2-5', gospel: 'Mark 10:46-52' },
	ORD_8_FRI_II: { first: '1 Pet 4:7-13', psalm: 'Ps 96:10-13', gospel: 'Mark 11:11-26' },
	ORD_8_SAT_II: { first: 'Jude 17, 20b-25', psalm: 'Ps 63:2-6', gospel: 'Mark 11:27-33' },

	ORD_9_MON_II: { first: '2 Pet 1:2-7', psalm: 'Ps 91:1-2, 14-16', gospel: 'Mark 12:1-12' },
	ORD_9_TUE_II: { first: '2 Pet 3:12-15a, 17-18', psalm: 'Ps 90:2-4, 10, 14, 16', gospel: 'Mark 12:13-17' },
	ORD_9_WED_II: { first: '2 Tim 1:1-3, 6-12', psalm: 'Ps 123:1-2', gospel: 'Mark 12:18-27' },
	ORD_9_THU_II: { first: '2 Tim 2:8-15', psalm: 'Ps 25:4-5, 8-10, 14', gospel: 'Mark 12:28-34' },
	ORD_9_FRI_II: { first: '2 Tim 3:10-17', psalm: 'Ps 119:157, 160-161, 165-166, 168', gospel: 'Mark 12:35-37' },
	ORD_9_SAT_II: { first: '2 Tim 4:1-8', psalm: 'Ps 71:8-9, 14-17, 22', gospel: 'Mark 12:38-44' },

	ORD_10_MON_II: { first: '1 Kgs 17:1-6', psalm: 'Ps 121:1-8', gospel: 'Matt 5:1-12' },
	ORD_10_TUE_II: { first: '1 Kgs 17:7-16', psalm: 'Ps 4:2-5, 7-8', gospel: 'Matt 5:13-16' },
	ORD_10_WED_II: { first: '1 Kgs 18:20-39', psalm: 'Ps 16:1-2, 4-5, 8, 11', gospel: 'Matt 5:17-19' },
	ORD_10_THU_II: { first: '1 Kgs 18:41-46', psalm: 'Ps 65:10-13', gospel: 'Matt 5:20-26' },
	ORD_10_FRI_II: { first: '1 Kgs 19:9a, 11-16', psalm: 'Ps 27:7-9, 13-14', gospel: 'Matt 5:27-32' },
	ORD_10_SAT_II: { first: '1 Kgs 19:19-21', psalm: 'Ps 16:1-2, 5, 7-10', gospel: 'Matt 5:33-37' },

	ORD_11_MON_II: { first: '1 Kgs 21:1-16', psalm: 'Ps 5:2-3, 5-7', gospel: 'Matt 5:38-42' },
	ORD_11_TUE_II: { first: '1 Kgs 21:17-29', psalm: 'Ps 51:3-6, 11, 16', gospel: 'Matt 5:43-48' },
	ORD_11_WED_II: { first: '2 Kgs 2:1, 6-14', psalm: 'Ps 31:20-21, 24', gospel: 'Matt 6:1-6, 16-18' },
	ORD_11_THU_II: { first: 'Sir 48:1-14', psalm: 'Ps 97:1-7', gospel: 'Matt 6:7-15' },
	ORD_11_FRI_II: { first: '2 Kgs 11:1-4, 9-18, 20', psalm: 'Ps 132:11-14, 17-18', gospel: 'Matt 6:19-23' },
	ORD_11_SAT_II: { first: '2 Chr 24:17-25', psalm: 'Ps 89:4-5, 29-34', gospel: 'Matt 6:24-34' },

	ORD_12_MON_II: { first: '2 Kgs 17:5-8, 13-15a, 18', psalm: 'Ps 60:3-5, 12-13', gospel: 'Matt 7:1-5' },
	ORD_12_TUE_II: { first: '2 Kgs 19:9b-11, 14-21, 31-35a, 36', psalm: 'Ps 48:2-4, 10-11', gospel: 'Matt 7:6, 12-14' },
	ORD_12_WED_II: { first: '2 Kgs 22:8-13; 23:1-3', psalm: 'Ps 119:33-37, 40', gospel: 'Matt 7:15-20' },
	ORD_12_THU_II: { first: '2 Kgs 24:8-17', psalm: 'Ps 79:1-5, 8-9', gospel: 'Matt 7:21-29' },
	ORD_12_FRI_II: { first: '2 Kgs 25:1-12', psalm: 'Ps 137:1-6', gospel: 'Matt 8:1-4' },
	ORD_12_SAT_II: { first: 'Lam 2:2, 10-14, 18-19', psalm: 'Ps 74:1-7, 20-21', gospel: 'Matt 8:5-17' },

	// -------------------------------------------------------------------------
	// 3C. Weeks 13–18 (Lectionary 377–412)
	// -------------------------------------------------------------------------
	ORD_13_MON_II: { first: 'Amos 2:6-10, 13-16', psalm: 'Ps 50:16-23', gospel: 'Matt 8:18-22' },
	ORD_13_TUE_II: { first: 'Amos 3:1-8; 4:11-12', psalm: 'Ps 5:5-8', gospel: 'Matt 8:23-27' },
	ORD_13_WED_II: { first: 'Amos 5:14-15, 21-24', psalm: 'Ps 50:7-13, 16-17', gospel: 'Matt 8:28-34' },
	ORD_13_THU_II: { first: 'Amos 7:10-17', psalm: 'Ps 19:8-11', gospel: 'Matt 9:1-8' },
	ORD_13_FRI_II: { first: 'Amos 8:4-6, 9-12', psalm: 'Ps 119:2, 10, 20, 30, 40, 131', gospel: 'Matt 9:9-13' },
	ORD_13_SAT_II: { first: 'Amos 9:11-15', psalm: 'Ps 85:9-14', gospel: 'Matt 9:14-17' },

	ORD_14_MON_II: { first: 'Hos 2:16, 17c-18, 21-22', psalm: 'Ps 145:2-9', gospel: 'Matt 9:18-26' },
	ORD_14_TUE_II: { first: 'Hos 8:4-7, 11-13', psalm: 'Ps 115:3-10', gospel: 'Matt 9:32-38' },
	ORD_14_WED_II: { first: 'Hos 10:1-3, 7-8, 12', psalm: 'Ps 105:2-7', gospel: 'Matt 10:1-7' },
	ORD_14_THU_II: { first: 'Hos 11:1-4, 8e-9', psalm: 'Ps 80:2-3, 15-16', gospel: 'Matt 10:7-15' },
	ORD_14_FRI_II: { first: 'Hos 14:2-10', psalm: 'Ps 51:3-4, 8-9, 12-14, 17', gospel: 'Matt 10:16-23' },
	ORD_14_SAT_II: { first: 'Isa 6:1-8', psalm: 'Ps 93:1-2, 5', gospel: 'Matt 10:24-33' },

	ORD_15_MON_II: { first: 'Isa 1:10-17', psalm: 'Ps 50:8-9, 16-17, 21, 23', gospel: 'Matt 10:34–11:1' },
	ORD_15_TUE_II: { first: 'Isa 7:1-9', psalm: 'Ps 48:2-8', gospel: 'Matt 11:20-24' },
	ORD_15_WED_II: { first: 'Isa 10:5-7, 13b-16', psalm: 'Ps 94:5-10, 14-15', gospel: 'Matt 11:25-27' },
	ORD_15_THU_II: { first: 'Isa 26:7-9, 12, 16-19', psalm: 'Ps 102:13-21', gospel: 'Matt 11:28-30' },
	ORD_15_FRI_II: { first: 'Isa 38:1-6, 21-22, 7-8', psalm: 'Isa 38:10-12, 16', gospel: 'Matt 12:1-8' },
	ORD_15_SAT_II: { first: 'Mic 2:1-5', psalm: 'Ps 10:1-4, 7-8, 14', gospel: 'Matt 12:14-21' },

	ORD_16_MON_II: { first: 'Mic 6:1-4, 6-8', psalm: 'Ps 50:5-6, 8-9, 16-17, 21, 23', gospel: 'Matt 12:38-42' },
	ORD_16_TUE_II: { first: 'Mic 7:14-15, 18-20', psalm: 'Ps 85:2-8', gospel: 'Matt 12:46-50' },
	ORD_16_WED_II: { first: 'Jer 1:1, 4-10', psalm: 'Ps 71:1-6, 15, 17', gospel: 'Matt 13:1-9' },
	ORD_16_THU_II: { first: 'Jer 2:1-3, 7-8, 12-13', psalm: 'Ps 36:6-11', gospel: 'Matt 13:10-17' },
	ORD_16_FRI_II: { first: 'Jer 3:14-17', psalm: 'Jer 31:10-13', gospel: 'Matt 13:18-23' },
	ORD_16_SAT_II: { first: 'Jer 7:1-11', psalm: 'Ps 84:3-6, 8, 11', gospel: 'Matt 13:24-30' },

	ORD_17_MON_II: { first: 'Jer 13:1-11', psalm: 'Deut 32:18-21', gospel: 'Matt 13:31-35' },
	ORD_17_TUE_II: { first: 'Jer 14:17-22', psalm: 'Ps 79:8-9, 11, 13', gospel: 'Matt 13:36-43' },
	ORD_17_WED_II: { first: 'Jer 15:10, 16-21', psalm: 'Ps 59:2-4, 10-11, 17-18', gospel: 'Matt 13:44-46' },
	ORD_17_THU_II: { first: 'Jer 18:1-6', psalm: 'Ps 146:1-6', gospel: 'Matt 13:47-53' },
	ORD_17_FRI_II: { first: 'Jer 26:1-9', psalm: 'Ps 69:5, 8-10, 14', gospel: 'Matt 13:54-58' },
	ORD_17_SAT_II: { first: 'Jer 26:11-16, 24', psalm: 'Ps 69:15-16, 30-31, 33-34', gospel: 'Matt 14:1-12' },

	ORD_18_MON_II: { first: 'Jer 28:1-17', psalm: 'Ps 119:29, 43, 79-80, 95, 102', gospel: 'Matt 14:13-21' },
	ORD_18_TUE_II: { first: 'Jer 30:1-2, 12-15, 18-22', psalm: 'Ps 102:16-23, 29', gospel: 'Matt 14:22-36' },
	ORD_18_WED_II: { first: 'Jer 31:1-7', psalm: 'Jer 31:10-13', gospel: 'Matt 15:21-28' },
	ORD_18_THU_II: { first: 'Jer 31:31-34', psalm: 'Ps 51:12-15, 18-19', gospel: 'Matt 16:13-23' },
	ORD_18_FRI_II: { first: 'Nah 2:1, 3; 3:1-3, 6-7', psalm: 'Deut 32:35-36, 39, 41', gospel: 'Matt 16:24-28' },
	ORD_18_SAT_II: { first: 'Hab 1:12–2:4', psalm: 'Ps 9:8-13', gospel: 'Matt 17:14-20' },

	// -------------------------------------------------------------------------
	// 3D. Weeks 19–24 (Lectionary 413–448)
	// -------------------------------------------------------------------------
	ORD_19_MON_II: { first: 'Ezek 1:2-5, 24-28c', psalm: 'Ps 148:1-2, 11-14', gospel: 'Matt 17:22-27' },
	ORD_19_TUE_II: { first: 'Ezek 2:8–3:4', psalm: 'Ps 119:14, 24, 72, 103, 111, 131', gospel: 'Matt 18:1-5, 10, 12-14' },
	ORD_19_WED_II: { first: 'Ezek 9:1-7; 10:18-22', psalm: 'Ps 113:1-6', gospel: 'Matt 18:15-20' },
	ORD_19_THU_II: { first: 'Ezek 12:1-12', psalm: 'Ps 78:56-59, 61-62', gospel: 'Matt 18:21–19:1' },
	ORD_19_FRI_II: { first: 'Ezek 16:1-15, 60, 63', psalm: 'Isa 12:2-6', gospel: 'Matt 19:3-12' },
	ORD_19_SAT_II: { first: 'Ezek 18:1-10, 13b, 30-32', psalm: 'Ps 51:12-15, 18-19', gospel: 'Matt 19:13-15' },

	ORD_20_MON_II: { first: 'Ezek 24:15-23', psalm: 'Deut 32:18-21', gospel: 'Matt 19:16-22' },
	ORD_20_TUE_II: { first: 'Ezek 28:1-10', psalm: 'Deut 32:26-28, 30, 35-36', gospel: 'Matt 19:23-30' },
	ORD_20_WED_II: { first: 'Ezek 34:1-11', psalm: 'Ps 23:1-6', gospel: 'Matt 20:1-16' },
	ORD_20_THU_II: { first: 'Ezek 36:23-28', psalm: 'Ps 51:12-15, 18-19', gospel: 'Matt 22:1-14' },
	ORD_20_FRI_II: { first: 'Ezek 37:1-14', psalm: 'Ps 107:2-9', gospel: 'Matt 22:34-40' },
	ORD_20_SAT_II: { first: 'Ezek 43:1-7ab', psalm: 'Ps 85:9-14', gospel: 'Matt 23:1-12' },

	ORD_21_MON_II: { first: '2 Thess 1:1-5, 11-12', psalm: 'Ps 96:1-5', gospel: 'Matt 23:13-22' },
	ORD_21_TUE_II: { first: '2 Thess 2:1-3a, 14-17', psalm: 'Ps 96:10-13', gospel: 'Matt 23:23-26' },
	ORD_21_WED_II: { first: '2 Thess 3:6-10, 16-18', psalm: 'Ps 128:1-2, 4-5', gospel: 'Matt 23:27-32' },
	ORD_21_THU_II: { first: '1 Cor 1:1-9', psalm: 'Ps 145:2-7', gospel: 'Matt 24:42-51' },
	ORD_21_FRI_II: { first: '1 Cor 1:17-25', psalm: 'Ps 33:1-2, 4-5, 10-11', gospel: 'Matt 25:1-13' },
	ORD_21_SAT_II: { first: '1 Cor 1:26-31', psalm: 'Ps 33:12-13, 18-21', gospel: 'Matt 25:14-30' },

	ORD_22_MON_II: { first: '1 Cor 2:1-5', psalm: 'Ps 119:97-102', gospel: 'Luke 4:16-30' },
	ORD_22_TUE_II: { first: '1 Cor 2:10b-16', psalm: 'Ps 145:8-14', gospel: 'Luke 4:31-37' },
	ORD_22_WED_II: { first: '1 Cor 3:1-9', psalm: 'Ps 33:12-15, 20-21', gospel: 'Luke 4:38-44' },
	ORD_22_THU_II: { first: '1 Cor 3:18-23', psalm: 'Ps 24:1-6', gospel: 'Luke 5:1-11' },
	ORD_22_FRI_II: { first: '1 Cor 4:1-5', psalm: 'Ps 37:3-6, 27-28, 39-40', gospel: 'Luke 5:33-39' },
	ORD_22_SAT_II: { first: '1 Cor 4:6b-15', psalm: 'Ps 145:17-21', gospel: 'Luke 6:1-5' },

	ORD_23_MON_II: { first: '1 Cor 5:1-8', psalm: 'Ps 5:5-7, 12', gospel: 'Luke 6:6-11' },
	ORD_23_TUE_II: { first: '1 Cor 6:1-11', psalm: 'Ps 149:1-6, 9', gospel: 'Luke 6:12-19' },
	ORD_23_WED_II: { first: '1 Cor 7:25-31', psalm: 'Ps 45:11-12, 14-17', gospel: 'Luke 6:20-26' },
	ORD_23_THU_II: { first: '1 Cor 8:1b-7, 11-13', psalm: 'Ps 139:1-3, 13-14, 23-24', gospel: 'Luke 6:27-38' },
	ORD_23_FRI_II: { first: '1 Cor 9:16-19, 22b-27', psalm: 'Ps 84:3-6, 12', gospel: 'Luke 6:39-42' },
	ORD_23_SAT_II: { first: '1 Cor 10:14-22', psalm: 'Ps 116:12-13, 17-18', gospel: 'Luke 6:43-49' },

	ORD_24_MON_II: { first: '1 Cor 11:17-26, 33', psalm: 'Ps 40:7-10, 17', gospel: 'Luke 7:1-10' },
	ORD_24_TUE_II: { first: '1 Cor 12:12-14, 27-31a', psalm: 'Ps 100:1-5', gospel: 'Luke 7:11-17' },
	ORD_24_WED_II: { first: '1 Cor 12:31–13:13', psalm: 'Ps 33:2-5, 12, 22', gospel: 'Luke 7:31-35' },
	ORD_24_THU_II: { first: '1 Cor 15:1-11', psalm: 'Ps 118:1-2, 16-17, 28', gospel: 'Luke 7:36-50' },
	ORD_24_FRI_II: { first: '1 Cor 15:12-20', psalm: 'Ps 17:1, 6-8, 15', gospel: 'Luke 8:1-3' },
	ORD_24_SAT_II: { first: '1 Cor 15:35-37, 42-49', psalm: 'Ps 56:10-14', gospel: 'Luke 8:4-15' },

	// -------------------------------------------------------------------------
	// 3E. Weeks 25–30 (Lectionary 449–484)
	// -------------------------------------------------------------------------
	ORD_25_MON_II: { first: 'Prov 3:27-34', psalm: 'Ps 15:2-5', gospel: 'Luke 8:16-18' },
	ORD_25_TUE_II: { first: 'Prov 21:1-6, 10-13', psalm: 'Ps 119:1, 27, 30, 34-35, 44', gospel: 'Luke 8:19-21' },
	ORD_25_WED_II: { first: 'Prov 30:5-9', psalm: 'Ps 119:29, 72, 89, 101, 104, 163', gospel: 'Luke 9:1-6' },
	ORD_25_THU_II: { first: 'Eccl 1:2-11', psalm: 'Ps 90:3-6, 12-14, 17', gospel: 'Luke 9:7-9' },
	ORD_25_FRI_II: { first: 'Eccl 3:1-11', psalm: 'Ps 144:1-4', gospel: 'Luke 9:18-22' },
	ORD_25_SAT_II: { first: 'Eccl 11:9–12:8', psalm: 'Ps 90:3-6, 12-14, 17', gospel: 'Luke 9:43b-45' },

	ORD_26_MON_II: { first: 'Job 1:6-22', psalm: 'Ps 17:1-3, 6-7', gospel: 'Luke 9:46-50' },
	ORD_26_TUE_II: { first: 'Job 3:1-3, 11-17, 20-23', psalm: 'Ps 88:2-8', gospel: 'Luke 9:51-56' },
	ORD_26_WED_II: { first: 'Job 9:1-12, 14-16', psalm: 'Ps 88:10-15', gospel: 'Luke 9:57-62' },
	ORD_26_THU_II: { first: 'Job 19:21-27', psalm: 'Ps 27:7-9, 13-14', gospel: 'Luke 10:1-12' },
	ORD_26_FRI_II: { first: 'Job 38:1, 12-21; 40:3-5', psalm: 'Ps 139:1-3, 7-10, 13-14', gospel: 'Luke 10:13-16' },
	ORD_26_SAT_II: { first: 'Job 42:1-3, 5-6, 12-17', psalm: 'Ps 119:66, 71, 75, 91, 125, 130', gospel: 'Luke 10:17-24' },

	ORD_27_MON_II: { first: 'Gal 1:6-12', psalm: 'Ps 111:1-2, 7-10', gospel: 'Luke 10:25-37' },
	ORD_27_TUE_II: { first: 'Gal 1:13-24', psalm: 'Ps 139:1-3, 13-15', gospel: 'Luke 10:38-42' },
	ORD_27_WED_II: { first: 'Gal 2:1-2, 7-14', psalm: 'Ps 117:1-2', gospel: 'Luke 11:1-4' },
	ORD_27_THU_II: { first: 'Gal 3:1-5', psalm: 'Luke 1:69-75', gospel: 'Luke 11:5-13' },
	ORD_27_FRI_II: { first: 'Gal 3:7-14', psalm: 'Ps 111:1-6', gospel: 'Luke 11:15-26' },
	ORD_27_SAT_II: { first: 'Gal 3:22-29', psalm: 'Ps 105:2-7', gospel: 'Luke 11:27-28' },

	ORD_28_MON_II: { first: 'Gal 4:22-24, 26-27, 31–5:1', psalm: 'Ps 113:1-7', gospel: 'Luke 11:29-32' },
	ORD_28_TUE_II: { first: 'Gal 5:1-6', psalm: 'Ps 119:41, 43-45, 47-48', gospel: 'Luke 11:37-41' },
	ORD_28_WED_II: { first: 'Gal 5:18-25', psalm: 'Ps 1:1-4, 6', gospel: 'Luke 11:42-46' },
	ORD_28_THU_II: { first: 'Eph 1:1-10', psalm: 'Ps 98:1-6', gospel: 'Luke 11:47-54' },
	ORD_28_FRI_II: { first: 'Eph 1:11-14', psalm: 'Ps 33:1-2, 4-5, 12-13', gospel: 'Luke 12:1-7' },
	ORD_28_SAT_II: { first: 'Eph 1:15-23', psalm: 'Ps 8:2-7', gospel: 'Luke 12:8-12' },

	ORD_29_MON_II: { first: 'Eph 2:1-10', psalm: 'Ps 100:1-5', gospel: 'Luke 12:13-21' },
	ORD_29_TUE_II: { first: 'Eph 2:12-22', psalm: 'Ps 85:9-14', gospel: 'Luke 12:35-38' },
	ORD_29_WED_II: { first: 'Eph 3:2-12', psalm: 'Isa 12:2-6', gospel: 'Luke 12:39-48' },
	ORD_29_THU_II: { first: 'Eph 3:14-21', psalm: 'Ps 33:1-2, 4-5, 11-12, 18-19', gospel: 'Luke 12:49-53' },
	ORD_29_FRI_II: { first: 'Eph 4:1-6', psalm: 'Ps 24:1-6', gospel: 'Luke 12:54-59' },
	ORD_29_SAT_II: { first: 'Eph 4:7-16', psalm: 'Ps 122:1-5', gospel: 'Luke 13:1-9' },

	ORD_30_MON_II: { first: 'Eph 4:32–5:8', psalm: 'Ps 1:1-4, 6', gospel: 'Luke 13:10-17' },
	ORD_30_TUE_II: { first: 'Eph 5:21-33', psalm: 'Ps 128:1-5', gospel: 'Luke 13:18-21' },
	ORD_30_WED_II: { first: 'Eph 6:1-9', psalm: 'Ps 145:10-14', gospel: 'Luke 13:22-30' },
	ORD_30_THU_II: { first: 'Eph 6:10-20', psalm: 'Ps 144:1-2, 9-10', gospel: 'Luke 13:31-35' },
	ORD_30_FRI_II: { first: 'Phil 1:1-11', psalm: 'Ps 111:1-6', gospel: 'Luke 14:1-6' },
	ORD_30_SAT_II: { first: 'Phil 1:18b-26', psalm: 'Ps 42:2-3, 5', gospel: 'Luke 14:1, 7-11' },

	// -------------------------------------------------------------------------
	// 3F. Weeks 31–34 (Lectionary 485–508)
	// -------------------------------------------------------------------------
	ORD_31_MON_II: { first: 'Phil 2:1-4', psalm: 'Ps 131:1-3', gospel: 'Luke 14:12-14' },
	ORD_31_TUE_II: { first: 'Phil 2:5-11', psalm: 'Ps 22:26-32', gospel: 'Luke 14:15-24' },
	ORD_31_WED_II: { first: 'Phil 2:12-18', psalm: 'Ps 27:1, 4, 13-14', gospel: 'Luke 14:25-33' },
	ORD_31_THU_II: { first: 'Phil 3:3-8a', psalm: 'Ps 105:2-7', gospel: 'Luke 15:1-10' },
	ORD_31_FRI_II: { first: 'Phil 3:17–4:1', psalm: 'Ps 122:1-5', gospel: 'Luke 16:1-8' },
	ORD_31_SAT_II: { first: 'Phil 4:10-19', psalm: 'Ps 112:1-2, 5-6, 8-9', gospel: 'Luke 16:9-15' },

	ORD_32_MON_II: { first: 'Titus 1:1-9', psalm: 'Ps 24:1-6', gospel: 'Luke 17:1-6' },
	ORD_32_TUE_II: { first: 'Titus 2:1-8, 11-14', psalm: 'Ps 37:3-4, 18, 23, 27, 29', gospel: 'Luke 17:7-10' },
	ORD_32_WED_II: { first: 'Titus 3:1-7', psalm: 'Ps 23:1-6', gospel: 'Luke 17:11-19' },
	ORD_32_THU_II: { first: 'Phlm 7-20', psalm: 'Ps 146:7-10', gospel: 'Luke 17:20-25' },
	ORD_32_FRI_II: { first: '2 John 4-9', psalm: 'Ps 119:1-2, 10-11, 17-18', gospel: 'Luke 17:26-37' },
	ORD_32_SAT_II: { first: '3 John 5-8', psalm: 'Ps 112:1-6', gospel: 'Luke 18:1-8' },

	ORD_33_MON_II: { first: 'Rev 1:1-4; 2:1-5', psalm: 'Ps 1:1-4, 6', gospel: 'Luke 18:35-43' },
	ORD_33_TUE_II: { first: 'Rev 3:1-6, 14-22', psalm: 'Ps 15:2-5', gospel: 'Luke 19:1-10' },
	ORD_33_WED_II: { first: 'Rev 4:1-11', psalm: 'Ps 150:1-6', gospel: 'Luke 19:11-28' },
	ORD_33_THU_II: { first: 'Rev 5:1-10', psalm: 'Ps 149:1-6, 9', gospel: 'Luke 19:41-44' },
	ORD_33_FRI_II: { first: 'Rev 10:8-11', psalm: 'Ps 119:14, 24, 72, 103, 111, 131', gospel: 'Luke 19:45-48' },
	ORD_33_SAT_II: { first: 'Rev 11:4-12', psalm: 'Ps 144:1-2, 9-10', gospel: 'Luke 20:27-40' },

	ORD_34_MON_II: { first: 'Rev 14:1-3, 4b-5', psalm: 'Ps 24:1-6', gospel: 'Luke 21:1-4' },
	ORD_34_TUE_II: { first: 'Rev 14:14-19', psalm: 'Ps 96:10-13', gospel: 'Luke 21:5-11' },
	ORD_34_WED_II: { first: 'Rev 15:1-4', psalm: 'Ps 98:1-3, 7-9', gospel: 'Luke 21:12-19' },
	ORD_34_THU_II: { first: 'Rev 18:1-2, 21-23; 19:1-3, 9a', psalm: 'Ps 100:1-5', gospel: 'Luke 21:20-28' },
	ORD_34_FRI_II: { first: 'Rev 20:1-4, 11–21:2', psalm: 'Ps 84:3-6, 8', gospel: 'Luke 21:29-33' },
	ORD_34_SAT_II: { first: 'Rev 22:1-7', psalm: 'Ps 95:1-7', gospel: 'Luke 21:34-36' }
};
