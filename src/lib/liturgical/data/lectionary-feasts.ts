import type { ReadingRef } from '../types';

/**
 * Proper lectionary readings for fixed-date Solemnities and Feasts
 * (Roman Catholic Lectionary for Mass / General Roman Calendar).
 *
 * Note: Christmas Octave keys (CHRISTMAS_DAY, ST_STEPHEN, ST_JOHN_EVANGELIST,
 * HOLY_INNOCENTS, MARY_MOTHER_OF_GOD) and Epiphany (EPIPHANY_A/B/C) live in
 * lectionary.ts alongside the core temporal cycle.
 */
export const LECTIONARY_FEASTS: Record<string, ReadingRef> = {
	// -------------------------------------------------------------------------
	// Q1 — January to March
	// -------------------------------------------------------------------------
	CONVERSION_OF_PAUL: {
		first: 'Acts 22:3-16',
		psalm: 'Ps 117:1-2',
		gospel: 'Mark 16:15-18'
	},
	PRESENTATION_OF_LORD: {
		first: 'Mal 3:1-4',
		psalm: 'Ps 24:7-10',
		second: 'Heb 2:14-18',
		gospel: 'Luke 2:22-40'
	},
	CHAIR_OF_PETER: {
		first: '1 Pet 5:1-4',
		psalm: 'Ps 23:1-6',
		gospel: 'Matt 16:13-19'
	},
	ST_JOSEPH: {
		first: '2 Sam 7:4-5a, 12-14a, 16',
		psalm: 'Ps 89:2-5, 27, 29',
		second: 'Rom 4:13, 16-18, 22',
		gospel: 'Matt 1:16, 18-21, 24a'
	},
	ANNUNCIATION: {
		first: 'Isa 7:10-14; 8:10',
		psalm: 'Ps 40:7-11',
		second: 'Heb 10:4-10',
		gospel: 'Luke 1:26-38'
	},

	// -------------------------------------------------------------------------
	// Q2 — April to June
	// -------------------------------------------------------------------------
	ST_MARK: {
		first: '1 Pet 5:5b-14',
		psalm: 'Ps 89:2-3, 6-7, 16-17',
		gospel: 'Mark 16:15-20'
	},
	PHILIP_AND_JAMES: {
		first: '1 Cor 15:1-8',
		psalm: 'Ps 19:2-5',
		gospel: 'John 14:6-14'
	},
	ST_MATTHIAS: {
		first: 'Acts 1:15-17, 20-26',
		psalm: 'Ps 113:1-8',
		gospel: 'John 15:9-17'
	},
	VISITATION: {
		first: 'Zeph 3:14-18a',
		psalm: 'Isa 12:2-6',
		gospel: 'Luke 1:39-56'
	},
	NATIVITY_JOHN_BAPTIST: {
		first: 'Isa 49:1-6',
		psalm: 'Ps 139:1-3, 13-15',
		second: 'Acts 13:22-26',
		gospel: 'Luke 1:57-66, 80'
	},
	PETER_AND_PAUL: {
		first: 'Acts 12:1-11',
		psalm: 'Ps 34:2-9',
		second: '2 Tim 4:6-8, 17-18',
		gospel: 'Matt 16:13-19'
	},

	// -------------------------------------------------------------------------
	// Q3 — July to September
	// -------------------------------------------------------------------------
	ST_THOMAS: {
		first: 'Eph 2:19-22',
		psalm: 'Ps 117:1-2',
		gospel: 'John 20:24-29'
	},
	MARY_MAGDALENE: {
		first: 'Song 3:1-4b',
		psalm: 'Ps 63:2-6, 8-9',
		gospel: 'John 20:1-2, 11-18'
	},
	ST_JAMES: {
		first: '2 Cor 4:7-15',
		psalm: 'Ps 126:1-6',
		gospel: 'Matt 20:20-28'
	},
	TRANSFIGURATION: {
		first: 'Dan 7:9-10, 13-14',
		psalm: 'Ps 97:1-2, 5-6, 9',
		second: '2 Pet 1:16-19',
		gospel: 'Matt 17:1-9'
	},
	ST_LAWRENCE: {
		first: '2 Cor 9:6-10',
		psalm: 'Ps 112:1-2, 5-9',
		gospel: 'John 12:24-26'
	},
	ASSUMPTION: {
		first: 'Rev 11:19a; 12:1-6a, 10ab',
		psalm: 'Ps 45:10-12, 16',
		second: '1 Cor 15:20-27',
		gospel: 'Luke 1:39-56'
	},
	ST_BARTHOLOMEW: {
		first: 'Rev 21:9b-14',
		psalm: 'Ps 145:10-13, 17-18',
		gospel: 'John 1:45-51'
	},
	NATIVITY_OF_MARY: {
		first: 'Mic 5:1-4a',
		psalm: 'Ps 13:6',
		gospel: 'Matt 1:1-16, 18-23'
	},
	EXALTATION_OF_CROSS: {
		first: 'Num 21:4b-9',
		psalm: 'Ps 78:1-2, 34-38',
		second: 'Phil 2:6-11',
		gospel: 'John 3:13-17'
	},
	ST_MATTHEW: {
		first: 'Eph 4:1-7, 11-13',
		psalm: 'Ps 19:2-5',
		gospel: 'Matt 9:9-13'
	},
	ARCHANGELS: {
		first: 'Dan 7:9-10, 13-14',
		psalm: 'Ps 138:1-5',
		gospel: 'John 1:47-51'
	},

	// -------------------------------------------------------------------------
	// Q4 — October to December
	// -------------------------------------------------------------------------
	ST_LUKE: {
		first: '2 Tim 4:10-17b',
		psalm: 'Ps 145:10-13, 17-18',
		gospel: 'Luke 10:1-9'
	},
	SIMON_AND_JUDE: {
		first: 'Eph 2:19-22',
		psalm: 'Ps 19:2-5',
		gospel: 'Luke 6:12-16'
	},
	ALL_SAINTS: {
		first: 'Rev 7:2-4, 9-14',
		psalm: 'Ps 24:1-6',
		second: '1 John 3:1-3',
		gospel: 'Matt 5:1-12a'
	},
	ALL_SOULS: {
		first: 'Wis 3:1-9',
		psalm: 'Ps 23:1-6',
		second: 'Rom 5:5-11',
		gospel: 'John 6:37-40'
	},
	LATERAN_BASILICA: {
		first: 'Ezek 47:1-2, 8-9, 12',
		psalm: 'Ps 46:2-3, 5-6, 8-9',
		second: '1 Cor 3:9c-11, 16-17',
		gospel: 'John 2:13-22'
	},
	ST_ANDREW: {
		first: 'Rom 10:9-18',
		psalm: 'Ps 19:2-5',
		gospel: 'Matt 4:18-22'
	},
	IMMACULATE_CONCEPTION: {
		first: 'Gen 3:9-15, 20',
		psalm: 'Ps 98:1-4',
		second: 'Eph 1:3-6, 11-12',
		gospel: 'Luke 1:26-38'
	},
	OUR_LADY_OF_GUADALUPE: {
		first: 'Zech 2:14-17',
		psalm: 'Jdt 13:18-19',
		gospel: 'Luke 1:26-38'
	}
};
