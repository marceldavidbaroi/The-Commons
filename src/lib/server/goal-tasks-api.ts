import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import {
	apiError,
	apiJson,
	type GoalApiAuthContext,
	VALID_TASK_PRIORITIES,
	VALID_TASK_STATUSES,
	VALID_TASK_TAGS,
	verifyGoalScope
} from '$lib/server/goal-api-auth';
import {
	DEFAULT_GOAL_TASKS_LIMIT,
	InvalidTaskCursorError,
	MAX_GOAL_TASKS_LIMIT,
	queryGoalTasksPage
} from '$lib/services/goal-tasks-query';
import type {
	GoalTaskPriority,
	GoalTaskSource,
	GoalTaskStatus,
	GoalTaskTag,
	GoalTasksFilter,
	GoalTasksSort
} from '$lib/types/goals';

const VALID_SORTS: readonly GoalTasksSort[] = ['newest', 'due_date', 'updated'];
const VALID_SOURCES: readonly GoalTaskSource[] = ['web', 'api'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parseCsvIntIds(
	raw: string | null,
	errorCode: string,
	label: string
): { ok: true; ids: number[] | undefined } | { ok: false; response: Response } {
	if (raw === null || raw.trim() === '') return { ok: true, ids: undefined };
	const parts = raw.split(',').map((s) => s.trim());
	const ids: number[] = [];
	for (const part of parts) {
		if (!/^\d+$/.test(part)) {
			return { ok: false, response: apiError(400, errorCode, `Invalid ${label}`) };
		}
		const n = Number(part);
		if (!Number.isSafeInteger(n) || n <= 0) {
			return { ok: false, response: apiError(400, errorCode, `Invalid ${label}`) };
		}
		ids.push(n);
	}
	return { ok: true, ids };
}

function parseCsvEnum<T extends string>(
	raw: string | null,
	valid: readonly T[],
	errorCode: string,
	label: string
): { ok: true; values: T[] | undefined } | { ok: false; response: Response } {
	if (raw === null || raw.trim() === '') return { ok: true, values: undefined };
	const parts = raw.split(',').map((s) => s.trim());
	const values: T[] = [];
	for (const part of parts) {
		if (!valid.includes(part as T)) {
			return { ok: false, response: apiError(400, errorCode, `Invalid ${label}: ${part}`) };
		}
		values.push(part as T);
	}
	return { ok: true, values };
}

export async function handleListGoalTasksRequest(options: {
	url: URL;
	auth: GoalApiAuthContext;
	supabase: SupabaseClient<Database>;
	fixedGoalId?: number;
}): Promise<Response> {
	const { url, auth, supabase, fixedGoalId } = options;
	const sp = url.searchParams;

	// Limit
	let limit = DEFAULT_GOAL_TASKS_LIMIT;
	const rawLimit = sp.get('limit');
	if (rawLimit !== null) {
		if (!/^\d+$/.test(rawLimit)) {
			return apiError(400, 'invalid_limit', 'limit must be an integer between 1 and 50');
		}
		const parsed = Number(rawLimit);
		if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > MAX_GOAL_TASKS_LIMIT) {
			return apiError(400, 'invalid_limit', 'limit must be an integer between 1 and 50');
		}
		limit = parsed;
	}

	// Sort
	const rawSort = sp.get('sort') ?? 'newest';
	if (!VALID_SORTS.includes(rawSort as GoalTasksSort)) {
		return apiError(400, 'invalid_sort', "sort must be 'newest', 'due_date', or 'updated'");
	}
	const sort = rawSort as GoalTasksSort;

	// Goal IDs & Scope enforcement
	let goalIds: number[] | undefined;
	if (fixedGoalId !== undefined) {
		const scopeErr = verifyGoalScope(auth, fixedGoalId);
		if (scopeErr) return scopeErr;
		goalIds = [fixedGoalId];
	} else {
		const parsedGoalIds = parseCsvIntIds(sp.get('goal_id'), 'invalid_goal_id', 'goal_id');
		if (!parsedGoalIds.ok) return parsedGoalIds.response;
		if (parsedGoalIds.ids && parsedGoalIds.ids.length > 0) {
			for (const gid of parsedGoalIds.ids) {
				const scopeErr = verifyGoalScope(auth, gid);
				if (scopeErr) return scopeErr;
			}
			goalIds = parsedGoalIds.ids;
		} else {
			goalIds = [auth.goalId];
		}
	}

	const parsedMilestones = parseCsvIntIds(
		sp.get('milestone_id'),
		'invalid_milestone_id',
		'milestone_id'
	);
	if (!parsedMilestones.ok) return parsedMilestones.response;

	const parsedModules = parseCsvIntIds(sp.get('module_id'), 'invalid_module_id', 'module_id');
	if (!parsedModules.ok) return parsedModules.response;

	const parsedStatuses = parseCsvEnum<GoalTaskStatus>(
		sp.get('status'),
		VALID_TASK_STATUSES,
		'invalid_status',
		'status'
	);
	if (!parsedStatuses.ok) return parsedStatuses.response;

	const parsedTags = parseCsvEnum<GoalTaskTag>(
		sp.get('tag'),
		VALID_TASK_TAGS,
		'invalid_tag',
		'tag'
	);
	if (!parsedTags.ok) return parsedTags.response;

	const parsedPriorities = parseCsvEnum<GoalTaskPriority>(
		sp.get('priority'),
		VALID_TASK_PRIORITIES,
		'invalid_priority',
		'priority'
	);
	if (!parsedPriorities.ok) return parsedPriorities.response;

	const rawSource = sp.get('source');
	let source: GoalTaskSource | null = null;
	if (rawSource !== null && rawSource.trim() !== '') {
		if (!VALID_SOURCES.includes(rawSource as GoalTaskSource)) {
			return apiError(400, 'invalid_source', "source must be 'web' or 'api'");
		}
		source = rawSource as GoalTaskSource;
	}

	const dueBefore = sp.get('due_before');
	if (dueBefore !== null && dueBefore !== '' && !DATE_REGEX.test(dueBefore)) {
		return apiError(400, 'invalid_date', 'due_before must be YYYY-MM-DD');
	}

	const dueAfter = sp.get('due_after');
	if (dueAfter !== null && dueAfter !== '' && !DATE_REGEX.test(dueAfter)) {
		return apiError(400, 'invalid_date', 'due_after must be YYYY-MM-DD');
	}

	const filters: GoalTasksFilter = {
		q: sp.get('q') ?? undefined,
		goalIds,
		milestoneIds: parsedMilestones.ids,
		moduleIds: parsedModules.ids,
		statuses: parsedStatuses.values,
		tags: parsedTags.values,
		priorities: parsedPriorities.values,
		source,
		dueBefore: dueBefore || null,
		dueAfter: dueAfter || null
	};

	const cursor = sp.get('cursor');

	try {
		const page = await queryGoalTasksPage(supabase, {
			filters,
			sort,
			cursor,
			limit
		});

		return apiJson({
			items: page.items,
			next_cursor: page.nextCursor,
			has_more: page.hasMore
		});
	} catch (err) {
		if (err instanceof InvalidTaskCursorError) {
			return apiError(400, 'invalid_cursor', 'Invalid cursor');
		}
		const message = err instanceof Error ? err.message : 'Failed to list tasks';
		return apiError(500, 'internal_error', message);
	}
}
