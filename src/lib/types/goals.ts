export type GoalStatus = 'draft' | 'active' | 'completed' | 'archived';
export type MilestoneStatus = 'locked' | 'in_progress' | 'passed' | 'slipped';
export type GoalModuleStatus = 'pending' | 'in_progress' | 'completed' | 'deferred';
export type GoalTaskStatus = 'todo' | 'in_progress' | 'done' | 'cut';
export type GoalTaskTag =
	| 'feature'
	| 'bug'
	| 'test'
	| 'refactor'
	| 'perf'
	| 'docs'
	| 'chore'
	| 'design'
	| 'research';
export const GOAL_TASK_TAGS: readonly GoalTaskTag[] = [
	'feature',
	'bug',
	'test',
	'refactor',
	'perf',
	'docs',
	'chore',
	'design',
	'research'
];
export type GoalTaskPriority = 'urgent' | 'high' | 'medium' | 'low' | 'none';
export const GOAL_TASK_PRIORITIES: readonly GoalTaskPriority[] = [
	'urgent',
	'high',
	'medium',
	'low',
	'none'
];
export type GoalTaskSource = 'web' | 'api';
export type DodCompletedBy = 'human' | 'agent';
export type GoalApiTokenScope = 'read' | 'read_write';

export interface GoalSummary {
	id: number;
	user_id: string;
	title: string;
	project_key?: string | null;
	north_star: string | null;
	start_date: string | null;
	target_end_date: string | null;
	weekly_hours_budget: number | null;
	status: GoalStatus;
	created_at: string;
	updated_at: string;
	total_milestones: number;
	passed_milestones: number;
}

export interface DefinitionOfDoneItem {
	id: number;
	goal_id: number;
	milestone_id: number | null;
	criterion: string;
	sort_order: number;
	is_done?: boolean;
	completed_at?: string | null;
	completed_by?: DodCompletedBy | null;
	updated_at?: string;
}

export interface MilestoneSummary {
	id: number;
	goal_id: number;
	title: string;
	sort_order: number;
	start_date: string | null;
	due_date: string | null;
	status: MilestoneStatus;
	passed_at: string | null;
	retrospective_note: string | null;
	dod_count: number;
	dod_items?: DefinitionOfDoneItem[];
	updated_at?: string;
}

export interface GoalDetail {
	id: number;
	user_id: string;
	title: string;
	project_key?: string | null;
	north_star: string | null;
	final_outcome: string | null;
	start_date: string | null;
	target_end_date: string | null;
	weekly_hours_budget: number | null;
	status: GoalStatus;
	created_at: string;
	updated_at: string;
	dod_items: DefinitionOfDoneItem[];
	milestones: MilestoneSummary[];
}

export interface GoalTask {
	id: number;
	module_id: number;
	title: string;
	description?: string | null;
	acceptance_note: string | null;
	resolution_note?: string | null;
	external_ref?: string | null;
	source?: GoalTaskSource;
	tag?: GoalTaskTag;
	priority?: GoalTaskPriority;
	estimated_minutes: number;
	actual_minutes: number | null;
	status: GoalTaskStatus;
	due_date: string | null;
	completed_at: string | null;
	sort_order: number;
	created_at?: string;
	updated_at?: string;
}

export interface GoalApiToken {
	id: number;
	user_id: string;
	goal_id: number;
	project_key: string | null;
	label: string;
	token_prefix: string;
	scope: GoalApiTokenScope;
	last_used_at: string | null;
	expires_at: string | null;
	revoked_at: string | null;
	created_at: string;
}

export interface ProvisionedGoalApiToken {
	id: number;
	token: string;
	token_prefix: string;
	label: string;
	scope: GoalApiTokenScope;
	created_at: string;
}

export interface GoalModuleWithTasks {
	id: number;
	milestone_id: number;
	title: string;
	description: string | null;
	sort_order: number;
	status: GoalModuleStatus;
	tasks: GoalTask[];
	hasMoreTasks: boolean;
	tasksCursor: { sort_order: number; id: number } | null;
	updated_at?: string;
}

export interface MilestoneDetail {
	id: number;
	goal_id: number;
	goal_title: string;
	title: string;
	sort_order: number;
	start_date: string | null;
	due_date: string | null;
	status: MilestoneStatus;
	passed_at: string | null;
	retrospective_note: string | null;
	dod_items: DefinitionOfDoneItem[];
	modules: GoalModuleWithTasks[];
}

export type GoalTasksSort = 'newest' | 'due_date' | 'updated';

export interface GoalTaskWithContext extends GoalTask {
	goal: {
		id: number;
		title: string;
		project_key: string | null;
		status: GoalStatus;
	};
	milestone: {
		id: number;
		title: string;
		status: MilestoneStatus;
	};
	module: {
		id: number;
		title: string;
		status: GoalModuleStatus;
	};
}

export interface GoalTasksFilter {
	q?: string;
	goalIds?: number[];
	milestoneIds?: number[];
	moduleIds?: number[];
	statuses?: GoalTaskStatus[];
	tags?: GoalTaskTag[];
	priorities?: GoalTaskPriority[];
	source?: GoalTaskSource | null;
	dueBefore?: string | null;
	dueAfter?: string | null;
}

export interface GoalTasksPage {
	items: GoalTaskWithContext[];
	nextCursor: string | null;
	hasMore: boolean;
}

export interface GoalTasksDomainSummary {
	goalId: number;
	title: string;
	projectKey: string | null;
	count: number;
}

export interface GoalTasksStatusSummary {
	status: GoalTaskStatus;
	count: number;
}

export interface GoalTasksTagSummary {
	tag: GoalTaskTag;
	count: number;
}

export interface GoalTasksPrioritySummary {
	priority: GoalTaskPriority;
	count: number;
}

export interface GoalTasksSummary {
	total: number;
	byDomain: GoalTasksDomainSummary[];
	byStatus: GoalTasksStatusSummary[];
	byTag: GoalTasksTagSummary[];
	byPriority: GoalTasksPrioritySummary[];
}
