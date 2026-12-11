import type { RequestHandler } from './$types';
import {
	apiError,
	apiJson,
	authenticateGoalToken,
	DOD_COLS,
	GOAL_DETAIL_COLS,
	isUniqueViolation,
	MILESTONE_COLS,
	MODULE_COLS,
	parseJsonBody,
	parsePositiveIntId,
	PROJECT_KEY_REGEX,
	TASK_COLS,
	VALID_GOAL_STATUSES,
	VALID_TASK_STATUSES,
	verifyGoalScope
} from '$lib/server/goal-api-auth';
import type { Database } from '$lib/types/database.types';
import type { GoalStatus, GoalTaskStatus } from '$lib/types/goals';

export const GET: RequestHandler = async ({ params, request, url }) => {
	const authResult = await authenticateGoalToken(request, 'read');
	if (!authResult.ok) return authResult.response;

	const goalId = parsePositiveIntId(params.goalId, 'goalId');
	if (!goalId) {
		return apiError(400, 'invalid_id', 'Invalid goalId');
	}

	const scopeErr = verifyGoalScope(authResult.auth, goalId);
	if (scopeErr) return scopeErr;

	const taskStatusParam = url.searchParams.get('task_status');
	let taskStatuses: GoalTaskStatus[] | null = null;
	if (taskStatusParam !== null && taskStatusParam.trim() !== '') {
		const rawStatuses = taskStatusParam
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean);
		for (const s of rawStatuses) {
			if (!VALID_TASK_STATUSES.includes(s as GoalTaskStatus)) {
				return apiError(400, 'invalid_task_status', `Invalid task_status value: ${s}`);
			}
		}
		taskStatuses = rawStatuses as GoalTaskStatus[];
	}

	const { auth, supabase } = authResult;

	const [{ data: goal, error: goalErr }, { data: milestones, error: msErr }, { data: dodItems, error: dodErr }] =
		await Promise.all([
			supabase
				.from('goals')
				.select(GOAL_DETAIL_COLS)
				.eq('id', goalId)
				.eq('user_id', auth.userId)
				.maybeSingle(),
			supabase
				.from('milestones')
				.select(MILESTONE_COLS)
				.eq('goal_id', goalId)
				.order('sort_order', { ascending: true })
				.order('id', { ascending: true }),
			supabase
				.from('definition_of_done_items')
				.select(DOD_COLS)
				.eq('goal_id', goalId)
				.order('sort_order', { ascending: true })
				.order('id', { ascending: true })
		]);

	if (goalErr) return apiError(500, 'internal_error', goalErr.message);
	if (!goal) return apiError(404, 'not_found', 'Goal not found');
	if (msErr) return apiError(500, 'internal_error', msErr.message);
	if (dodErr) return apiError(500, 'internal_error', dodErr.message);

	const milestoneRows = milestones ?? [];
	const milestoneIds = milestoneRows.map((m) => m.id);

	let moduleRows: Array<{
		id: number;
		milestone_id: number;
		title: string;
		description: string | null;
		sort_order: number;
		status: string;
	}> = [];

	if (milestoneIds.length > 0) {
		const { data: mods, error: modErr } = await supabase
			.from('goal_modules')
			.select(MODULE_COLS)
			.in('milestone_id', milestoneIds)
			.order('sort_order', { ascending: true })
			.order('id', { ascending: true });

		if (modErr) return apiError(500, 'internal_error', modErr.message);
		moduleRows = mods ?? [];
	}

	const moduleIds = moduleRows.map((m) => m.id);
	let taskRows: Array<Record<string, unknown>> = [];

	if (moduleIds.length > 0) {
		let taskQuery = supabase
			.from('goal_tasks')
			.select(TASK_COLS)
			.in('module_id', moduleIds);

		if (taskStatuses && taskStatuses.length > 0) {
			taskQuery = taskQuery.in('status', taskStatuses);
		} else {
			taskQuery = taskQuery.neq('status', 'cut');
		}

		const { data: tasks, error: taskErr } = await taskQuery
			.order('sort_order', { ascending: true })
			.order('id', { ascending: true });

		if (taskErr) return apiError(500, 'internal_error', taskErr.message);
		taskRows = tasks ?? [];
	}

	const tasksByModule = new Map<number, Array<Record<string, unknown>>>();
	for (const task of taskRows) {
		const moduleId = task.module_id as number;
		const list = tasksByModule.get(moduleId) ?? [];
		list.push(task);
		tasksByModule.set(moduleId, list);
	}

	const modulesByMilestone = new Map<number, Array<Record<string, unknown>>>();
	for (const mod of moduleRows) {
		const list = modulesByMilestone.get(mod.milestone_id) ?? [];
		list.push({
			...mod,
			tasks: tasksByModule.get(mod.id) ?? []
		});
		modulesByMilestone.set(mod.milestone_id, list);
	}

	return apiJson({
		...goal,
		dod_items: dodItems ?? [],
		milestones: milestoneRows.map((ms) => ({
			...ms,
			modules: modulesByMilestone.get(ms.id) ?? []
		}))
	});
};

export const PATCH: RequestHandler = async ({ params, request }) => {
	const authResult = await authenticateGoalToken(request, 'read_write');
	if (!authResult.ok) return authResult.response;

	const goalId = parsePositiveIntId(params.goalId, 'goalId');
	if (!goalId) {
		return apiError(400, 'invalid_id', 'Invalid goalId');
	}

	const scopeErr = verifyGoalScope(authResult.auth, goalId);
	if (scopeErr) return scopeErr;

	const bodyResult = await parseJsonBody(request);
	if (!bodyResult.ok) return bodyResult.response;
	const body = bodyResult.data;

	const updates: Database['public']['Tables']['goals']['Update'] = {};

	if ('title' in body) {
		if (typeof body.title !== 'string' || body.title.trim().length === 0) {
			return apiError(400, 'invalid_title', 'title must be a non-empty string');
		}
		updates.title = body.title.trim();
	}

	if ('north_star' in body) {
		if (body.north_star !== null && typeof body.north_star !== 'string') {
			return apiError(400, 'invalid_north_star', 'north_star must be a string or null');
		}
		updates.north_star = body.north_star;
	}

	if ('final_outcome' in body) {
		if (body.final_outcome !== null && typeof body.final_outcome !== 'string') {
			return apiError(400, 'invalid_final_outcome', 'final_outcome must be a string or null');
		}
		updates.final_outcome = body.final_outcome;
	}

	if ('start_date' in body) {
		if (body.start_date !== null && typeof body.start_date !== 'string') {
			return apiError(400, 'invalid_start_date', 'start_date must be a date string or null');
		}
		updates.start_date = body.start_date;
	}

	if ('target_end_date' in body) {
		if (body.target_end_date !== null && typeof body.target_end_date !== 'string') {
			return apiError(
				400,
				'invalid_target_end_date',
				'target_end_date must be a date string or null'
			);
		}
		updates.target_end_date = body.target_end_date;
	}

	if ('weekly_hours_budget' in body) {
		if (
			body.weekly_hours_budget !== null &&
			(typeof body.weekly_hours_budget !== 'number' ||
				!Number.isFinite(body.weekly_hours_budget) ||
				body.weekly_hours_budget < 0)
		) {
			return apiError(
				400,
				'invalid_weekly_hours_budget',
				'weekly_hours_budget must be a non-negative number or null'
			);
		}
		updates.weekly_hours_budget = body.weekly_hours_budget;
	}

	if ('status' in body) {
		if (typeof body.status !== 'string' || !VALID_GOAL_STATUSES.includes(body.status as GoalStatus)) {
			return apiError(400, 'invalid_status', 'Invalid goal status');
		}
		updates.status = body.status;
	}

	if ('project_key' in body) {
		if (body.project_key === null) {
			updates.project_key = null;
		} else if (typeof body.project_key === 'string') {
			const trimmed = body.project_key.trim();
			if (trimmed.length === 0) {
				updates.project_key = null;
			} else if (!PROJECT_KEY_REGEX.test(trimmed)) {
				return apiError(
					400,
					'invalid_project_key',
					'project_key must be a lowercase slug (^[a-z0-9]+(?:-[a-z0-9]+)*$)'
				);
			} else {
				updates.project_key = trimmed;
			}
		} else {
			return apiError(400, 'invalid_project_key', 'project_key must be a string or null');
		}
	}

	if (Object.keys(updates).length === 0) {
		return apiError(400, 'empty_update', 'No valid fields provided to update');
	}

	const { auth, supabase } = authResult;
	const { data, error } = await supabase
		.from('goals')
		.update(updates)
		.eq('id', goalId)
		.eq('user_id', auth.userId)
		.select(GOAL_DETAIL_COLS)
		.maybeSingle();

	if (error) {
		if (isUniqueViolation(error)) {
			return apiError(409, 'duplicate_project_key', 'project_key is already in use');
		}
		return apiError(500, 'internal_error', error.message);
	}

	if (!data) {
		return apiError(404, 'not_found', 'Goal not found');
	}

	return apiJson(data);
};
