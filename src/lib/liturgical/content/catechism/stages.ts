export type CatechismStageId = 'orientation' | 'believe' | 'worship' | 'live' | 'pray';

export interface CatechismStageMeta {
	id: CatechismStageId;
	order: number;
	short_label: string;
	title: string;
	subtitle: string;
	goal: string;
	expected_lessons: number;
	formula_ids: string[];
}

export const CATECHISM_STAGES: CatechismStageMeta[] = [
	{
		id: 'orientation',
		order: 0,
		short_label: 'Start Here',
		title: 'Stage 0: Orientation',
		subtitle: 'What is the CCC?',
		goal: 'Get a clear map of the Catechism and its 4 Pillars before diving in.',
		expected_lessons: 3,
		formula_ids: []
	},
	{
		id: 'believe',
		order: 1,
		short_label: 'Believe',
		title: 'Part 1: Believe',
		subtitle: 'The Profession of Faith',
		goal: 'Who is God, and why does any of this matter?',
		expected_lessons: 7,
		formula_ids: ['seven-gifts-of-the-holy-spirit', 'four-last-things']
	},
	{
		id: 'worship',
		order: 2,
		short_label: 'Worship',
		title: 'Part 2: Worship',
		subtitle: 'The Celebration of the Christian Mystery',
		goal: 'What is actually happening when I walk into a Catholic church?',
		expected_lessons: 6,
		formula_ids: ['five-precepts-of-the-church']
	},
	{
		id: 'live',
		order: 3,
		short_label: 'Live',
		title: 'Part 3: Live',
		subtitle: 'Life in Christ',
		goal: 'How am I supposed to live?',
		expected_lessons: 6,
		formula_ids: [
			'two-commandments-of-love',
			'golden-rule',
			'beatitudes',
			'three-theological-virtues',
			'four-cardinal-virtues',
			'twelve-fruits-of-the-holy-spirit',
			'seven-corporal-works-of-mercy',
			'seven-spiritual-works-of-mercy',
			'seven-capital-sins'
		]
	},
	{
		id: 'pray',
		order: 4,
		short_label: 'Pray',
		title: 'Part 4: Pray',
		subtitle: 'Christian Prayer',
		goal: 'How do I actually talk to God every day?',
		expected_lessons: 5,
		formula_ids: []
	}
];

export const STAGE_ORDER: CatechismStageId[] = CATECHISM_STAGES.map((s) => s.id);

export function isStageId(value: string): value is CatechismStageId {
	return STAGE_ORDER.includes(value as CatechismStageId);
}

export function getStageMeta(id: CatechismStageId): CatechismStageMeta | undefined {
	return CATECHISM_STAGES.find((s) => s.id === id);
}
