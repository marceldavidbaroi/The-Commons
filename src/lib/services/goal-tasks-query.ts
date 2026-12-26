import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import {
	GOAL_TASK_PRIORITIES,
	GOAL_TASK_TAGS,
	type GoalModuleStatus,
	type GoalStatus,
	type GoalTaskPriority,
	type GoalTaskSource,
	type GoalTaskStatus,
	type GoalTaskTag,
	type GoalTaskWithContext,
	type GoalTasksDomainSummary,
	type GoalTasksFilter,
	type GoalTasksPage,
	type GoalTasksPrioritySummary,
	type GoalTasksSort,
	type GoalTasksStatusSummary,
	type GoalTasksSummary,
	type GoalTasksTagSummary,
	type MilestoneStatus
} from '$lib/types/goals';

export const DEFAULT_GOAL_TASKS_LIMIT = 20;
export const MAX_GOAL_TASKS_LIMIT = 50;
export const DEFAULT_NON_CUT_STATUSES: GoalTaskStatus[] = ['todo', 'in_progress', 'done'];

export const GOAL_TASK_CONTEXT_COLS =
	'id, module_id, module_title, module_status, milestone_id, milestone_title, milestone_status, goal_id, goal_title, goal_project_key, goal_status, title, description, acceptance_note, resolution_note, external_ref, source, tag, priority, estimated_minutes, actual_minutes, status, due_date, completed_at, sort_order, created_at, updated_at';

export interface GoalTasksCursorPayload {
	sort: GoalTasksSort;
	value: string | null;
	id: number;
}

export class InvalidTaskCursorError extends Error {
	constructor(message = 'Invalid cursor') {
		super(message);
		this.name = 'InvalidTaskCursorError';
	}
}

export function encodeGoalTasksCursor(payload: GoalTasksCursorPayload): string {
	const json = JSON.stringify(payload);
	if (typeof Buffer !== 'undefined') {
		return Buffer.from(json, 'utf8').toString('base64url');
	}
	const bytes = new TextEncoder().encode(json);
	let bin = '';
	for (const b of bytes) bin += String.fromCharCode(b);
	return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeGoalTasksCursor(
	raw: string,
	expectedSort: GoalTasksSort
): GoalTasksCursorPayload {
	try {
		const normalized = raw.replace(/-/g, '+').replace(/_/g, '/');
		let json: string;
		if (typeof Buffer !== 'undefined') {
			json = Buffer.from(normalized, 'base64').toString('utf8');
		} else {
			const bin = atob(normalized);
			const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
			json = new TextDecoder().decode(bytes);
		}
		const parsed = JSON.parse(json) as Partial<GoalTasksCursorPayload>;
		if (
			!parsed ||
			typeof parsed !== 'object' ||
			parsed.sort !== expectedSort ||
			typeof parsed.id !== 'number' ||
			!Number.isSafeInteger(parsed.id) ||
			parsed.id <= 0
		) {
			throw new InvalidTaskCursorError();
		}
		if (expectedSort === 'due_date') {
			if (parsed.value !== null && typeof parsed.value !== 'string') {
				throw new InvalidTaskCursorError();
			}
		} else if (typeof parsed.value !== 'string' || parsed.value.length === 0) {
			throw new InvalidTaskCursorError();
		}
		return {
			sort: parsed.sort,
			value: parsed.value ?? null,
			id: parsed.id
		};
	} catch (err) {
		if (err instanceof InvalidTaskCursorError) throw err;
		throw new InvalidTaskCursorError();
	}
}

export function sanitizeSearchQuery(raw: string | undefined | null): string {
	if (!raw) return '';
	return raw.replace(/[(),*\\]/g, '').trim();
}

type ContextViewRow = Database['public']['Views']['goal_tasks_with_context']['Row'];

export function mapContextRowToGoalTask(row: ContextViewRow): GoalTaskWithContext {
	return {
		id: row.id ?? 0,
		module_id: row.module_id ?? 0,
		title: row.title ?? '',
		description: row.description ?? null,
		acceptance_note: row.acceptance_note ?? null,
		resolution_note: row.resolution_note ?? null,
		external_ref: row.external_ref ?? null,
		source: (row.source as GoalTaskSource | null) ?? 'web',
		tag: (row.tag as GoalTaskTag | null) ?? 'feature',
		priority: (row.priority as GoalTaskPriority | null) ?? 'medium',
		estimated_minutes: row.estimated_minutes ?? 60,
		actual_minutes: row.actual_minutes ?? null,
		status: (row.status as GoalTaskStatus | null) ?? 'todo',
		due_date: row.due_date ?? null,
		completed_at: row.completed_at ?? null,
		sort_order: row.sort_order ?? 0,
		created_at: row.created_at ?? undefined,
		updated_at: row.updated_at ?? undefined,
		module: {
			id: row.module_id ?? 0,
			title: row.module_title ?? '',
			status: (row.module_status as GoalModuleStatus | null) ?? 'pending'
		},
		milestone: {
			id: row.milestone_id ?? 0,
			title: row.milestone_title ?? '',
			status: (row.milestone_status as MilestoneStatus | null) ?? 'locked'
		},
		goal: {
			id: row.goal_id ?? 0,
			title: row.goal_title ?? '',
			project_key: row.goal_project_key ?? null,
			status: (row.goal_status as GoalStatus | null) ?? 'active'
		}
	};
}

function getCursorValue(row: ContextViewRow, sort: GoalTasksSort): string | null {
	if (sort === 'due_date') return row.due_date ?? null;
	if (sort === 'updated') return row.updated_at ?? null;
	return row.created_at ?? null;
}

function applyGoalTasksFilters<T>(query: T, filters: GoalTasksFilter): T {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let qBuilder = query as any;

	if (filters.goalIds && filters.goalIds.length > 0) {
		qBuilder = qBuilder.in('goal_id', filters.goalIds);
	}
	if (filters.milestoneIds && filters.milestoneIds.length > 0) {
		qBuilder = qBuilder.in('milestone_id', filters.milestoneIds);
	}
	if (filters.moduleIds && filters.moduleIds.length > 0) {
		qBuilder = qBuilder.in('module_id', filters.moduleIds);
	}

	const statuses =
		filters.statuses && filters.statuses.length > 0 ? filters.statuses : DEFAULT_NON_CUT_STATUSES;
	qBuilder = qBuilder.in('status', statuses);

	if (filters.tags && filters.tags.length > 0) {
		qBuilder = qBuilder.in('tag', filters.tags);
	}
	if (filters.priorities && filters.priorities.length > 0) {
		qBuilder = qBuilder.in('priority', filters.priorities);
	}
	if (filters.source) {
		qBuilder = qBuilder.eq('source', filters.source);
	}
	if (filters.dueBefore) {
		qBuilder = qBuilder.lte('due_date', filters.dueBefore);
	}
	if (filters.dueAfter) {
		qBuilder = qBuilder.gte('due_date', filters.dueAfter);
	}

	const q = sanitizeSearchQuery(filters.q);
	if (q.length > 0) {
		const pattern = `%${q}%`;
		qBuilder = qBuilder.or(
			`title.ilike.${pattern},description.ilike.${pattern},external_ref.ilike.${pattern}`
		);
	}

	return qBuilder;
}

export async function queryGoalTasksPage(
	client: SupabaseClient<Database>,
	options: {
		filters?: GoalTasksFilter;
		sort?: GoalTasksSort;
		cursor?: string | null;
		limit?: number;
	} = {}
): Promise<GoalTasksPage> {
	const sort: GoalTasksSort = options.sort ?? 'newest';
	const limit = Math.min(
		Math.max(1, options.limit ?? DEFAULT_GOAL_TASKS_LIMIT),
		MAX_GOAL_TASKS_LIMIT
	);
	const filters = options.filters ?? {};
	const decodedCursor = options.cursor ? decodeGoalTasksCursor(options.cursor, sort) : null;

	let query = applyGoalTasksFilters(
		client.from('goal_tasks_with_context').select(GOAL_TASK_CONTEXT_COLS),
		filters
	);

	if (sort === 'due_date') {
		query = query.order('due_date', { ascending: true, nullsFirst: false }).order('id', {
			ascending: true
		});
		if (decodedCursor) {
			if (decodedCursor.value === null) {
				query = query.is('due_date', null).gt('id', decodedCursor.id);
			} else {
				query = query.or(
					`due_date.gt.${decodedCursor.value},and(due_date.eq.${decodedCursor.value},id.gt.${decodedCursor.id}),due_date.is.null`
				);
			}
		}
	} else if (sort === 'updated') {
		query = query.order('updated_at', { ascending: false }).order('id', { ascending: false });
		if (decodedCursor && decodedCursor.value !== null) {
			query = query.or(
				`updated_at.lt.${decodedCursor.value},and(updated_at.eq.${decodedCursor.value},id.lt.${decodedCursor.id})`
			);
		}
	} else {
		query = query.order('created_at', { ascending: false }).order('id', { ascending: false });
		if (decodedCursor && decodedCursor.value !== null) {
			query = query.or(
				`created_at.lt.${decodedCursor.value},and(created_at.eq.${decodedCursor.value},id.lt.${decodedCursor.id})`
			);
		}
	}

	const { data, error } = await query.limit(limit + 1);
	if (error) {
		throw error;
	}

	const rows = (data ?? []) as ContextViewRow[];
	const hasMore = rows.length > limit;
	const pageRows = hasMore ? rows.slice(0, limit) : rows;
	const lastRow = pageRows[pageRows.length - 1];
	const nextCursor =
		hasMore && lastRow && lastRow.id
			? encodeGoalTasksCursor({
					sort,
					value: getCursorValue(lastRow, sort),
					id: lastRow.id
				})
			: null;

	return {
		items: pageRows.map(mapContextRowToGoalTask),
		nextCursor,
		hasMore
	};
}

async function countGoalTasks(
	client: SupabaseClient<Database>,
	filters: GoalTasksFilter
): Promise<number> {
	const query = applyGoalTasksFilters(
		client.from('goal_tasks_with_context').select('id', { count: 'exact', head: true }),
		filters
	);
	const { count, error } = await query;
	if (error) throw error;
	return count ?? 0;
}

export async function queryGoalTasksSummary(
	client: SupabaseClient<Database>,
	filters: GoalTasksFilter,
	goals: { id: number; title: string; project_key: string | null }[]
): Promise<GoalTasksSummary> {
	const candidateGoals =
		filters.goalIds && filters.goalIds.length > 0
			? goals.filter((g) => filters.goalIds!.includes(g.id))
			: goals;

	const activeStatuses =
		filters.statuses && filters.statuses.length > 0 ? filters.statuses : DEFAULT_NON_CUT_STATUSES;
	const candidateTags = filters.tags && filters.tags.length > 0 ? filters.tags : GOAL_TASK_TAGS;
	const candidatePriorities =
		filters.priorities && filters.priorities.length > 0 ? filters.priorities : GOAL_TASK_PRIORITIES;

	const [total, domainCounts, statusCounts, tagCounts, priorityCounts] = await Promise.all([
		countGoalTasks(client, filters),
		Promise.all(
			candidateGoals.map(async (g): Promise<GoalTasksDomainSummary> => ({
				goalId: g.id,
				title: g.title,
				projectKey: g.project_key,
				count: await countGoalTasks(client, { ...filters, goalIds: [g.id] })
			}))
		),
		Promise.all(
			activeStatuses.map(async (st): Promise<GoalTasksStatusSummary> => ({
				status: st,
				count: await countGoalTasks(client, { ...filters, statuses: [st] })
			}))
		),
		Promise.all(
			candidateTags.map(async (tg): Promise<GoalTasksTagSummary> => ({
				tag: tg,
				count: await countGoalTasks(client, { ...filters, tags: [tg] })
			}))
		),
		Promise.all(
			candidatePriorities.map(async (pr): Promise<GoalTasksPrioritySummary> => ({
				priority: pr,
				count: await countGoalTasks(client, { ...filters, priorities: [pr] })
			}))
		)
	]);

	return {
		total,
		byDomain: domainCounts.filter((d) => d.count > 0).sort((a, b) => b.count - a.count),
		byStatus: statusCounts,
		byTag: tagCounts.filter((t) => t.count > 0).sort((a, b) => b.count - a.count),
		byPriority: priorityCounts.filter((p) => p.count > 0)
	};
}
