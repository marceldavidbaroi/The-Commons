import type { RequestHandler } from './$types';
import {
	apiError,
	apiJson,
	authenticateGoalToken,
	parseJsonBody,
	parsePositiveIntId,
	TASK_COLS,
	VALID_TASK_PRIORITIES,
	VALID_TASK_TAGS,
	verifyGoalScope
} from '$lib/server/goal-api-auth';
import { handleListGoalTasksRequest } from '$lib/server/goal-tasks-api';
import type { GoalTaskPriority, GoalTaskTag } from '$lib/types/goals';

export const GET: RequestHandler = async ({ params, request, url }) => {
	const authResult = await authenticateGoalToken(request, 'read');
	if (!authResult.ok) return authResult.response;

	const goalId = parsePositiveIntId(params.goalId, 'goalId');
	if (!goalId) {
		return apiError(400, 'invalid_id', 'Invalid goalId');
	}

	return handleListGoalTasksRequest({
		url,
		auth: authResult.auth,
		supabase: authResult.supabase,
		fixedGoalId: goalId
	});
};

export const POST: RequestHandler = async ({ params, request }) => {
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

	if (typeof body.module_id !== 'number' || !Number.isInteger(body.module_id) || body.module_id <= 0) {
		return apiError(400, 'invalid_module_id', 'module_id must be a positive integer');
	}

	if (typeof body.title !== 'string' || body.title.trim().length === 0) {
		return apiError(400, 'invalid_title', 'title is required');
	}

	if (body.description !== undefined && body.description !== null && typeof body.description !== 'string') {
		return apiError(400, 'invalid_description', 'description must be a string or null');
	}

	if (
		body.acceptance_note !== undefined &&
		body.acceptance_note !== null &&
		typeof body.acceptance_note !== 'string'
	) {
		return apiError(400, 'invalid_acceptance_note', 'acceptance_note must be a string or null');
	}

	if (body.due_date !== undefined && body.due_date !== null && typeof body.due_date !== 'string') {
		return apiError(400, 'invalid_due_date', 'due_date must be a date string or null');
	}

	let estimatedMinutes = 60;
	if (body.estimated_minutes !== undefined) {
		if (
			typeof body.estimated_minutes !== 'number' ||
			!Number.isInteger(body.estimated_minutes) ||
			body.estimated_minutes < 15 ||
			body.estimated_minutes > 240
		) {
			return apiError(
				400,
				'invalid_estimated_minutes',
				'estimated_minutes must be an integer between 15 and 240'
			);
		}
		estimatedMinutes = body.estimated_minutes;
	}

	const status = typeof body.status === 'string' ? body.status : 'todo';
	if (status !== 'todo' && status !== 'in_progress') {
		return apiError(400, 'invalid_status', "status must be 'todo' or 'in_progress'");
	}

	const tag = (body.tag as GoalTaskTag | undefined) ?? 'feature';
	if (!VALID_TASK_TAGS.includes(tag)) {
		return apiError(400, 'invalid_tag', 'Invalid task tag');
	}

	const priority = (body.priority as GoalTaskPriority | undefined) ?? 'medium';
	if (!VALID_TASK_PRIORITIES.includes(priority)) {
		return apiError(400, 'invalid_priority', 'Invalid task priority');
	}

	const { supabase } = authResult;
	const { data: mod, error: modErr } = await supabase
		.from('goal_modules')
		.select('id, milestones!inner(goal_id)')
		.eq('id', body.module_id)
		.maybeSingle();

	if (modErr) return apiError(500, 'internal_error', modErr.message);
	if (!mod) return apiError(404, 'not_found', 'Module not found');

	const ms = mod.milestones as unknown as { goal_id: number };
	if (ms.goal_id !== goalId) {
		return apiError(403, 'forbidden', 'module_id does not belong to this goal');
	}

	const { data: maxRow, error: maxErr } = await supabase
		.from('goal_tasks')
		.select('sort_order')
		.eq('module_id', body.module_id)
		.order('sort_order', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (maxErr) return apiError(500, 'internal_error', maxErr.message);

	const nextSortOrder = (maxRow?.sort_order ?? -1) + 1;

	const { data, error } = await supabase
		.from('goal_tasks')
		.insert({
			module_id: body.module_id,
			title: body.title.trim(),
			description: (body.description as string | null | undefined) ?? null,
			acceptance_note: (body.acceptance_note as string | null | undefined) ?? null,
			estimated_minutes: estimatedMinutes,
			due_date: (body.due_date as string | null | undefined) ?? null,
			status,
			tag,
			priority,
			source: 'api',
			sort_order: nextSortOrder
		})
		.select(TASK_COLS)
		.single();

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson(data, 201);
};
