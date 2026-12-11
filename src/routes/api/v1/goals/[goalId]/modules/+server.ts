import type { RequestHandler } from './$types';
import {
	apiError,
	apiJson,
	authenticateGoalToken,
	MODULE_COLS,
	parseJsonBody,
	parsePositiveIntId,
	VALID_MODULE_STATUSES,
	verifyGoalScope
} from '$lib/server/goal-api-auth';
import type { GoalModuleStatus } from '$lib/types/goals';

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

	if (typeof body.milestone_id !== 'number' || !Number.isInteger(body.milestone_id) || body.milestone_id <= 0) {
		return apiError(400, 'invalid_milestone_id', 'milestone_id must be a positive integer');
	}

	if (typeof body.title !== 'string' || body.title.trim().length === 0) {
		return apiError(400, 'invalid_title', 'title is required');
	}

	if (body.description !== undefined && body.description !== null && typeof body.description !== 'string') {
		return apiError(400, 'invalid_description', 'description must be a string or null');
	}

	const status: GoalModuleStatus =
		typeof body.status === 'string' ? (body.status as GoalModuleStatus) : 'pending';
	if (!VALID_MODULE_STATUSES.includes(status)) {
		return apiError(400, 'invalid_status', 'Invalid module status');
	}

	const { supabase } = authResult;
	const { data: milestone, error: msErr } = await supabase
		.from('milestones')
		.select('id, goal_id')
		.eq('id', body.milestone_id)
		.maybeSingle();

	if (msErr) return apiError(500, 'internal_error', msErr.message);
	if (!milestone) return apiError(404, 'not_found', 'Milestone not found');
	if (milestone.goal_id !== goalId) {
		return apiError(403, 'forbidden', 'milestone_id does not belong to this goal');
	}

	const { data: maxRow, error: maxErr } = await supabase
		.from('goal_modules')
		.select('sort_order')
		.eq('milestone_id', body.milestone_id)
		.order('sort_order', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (maxErr) return apiError(500, 'internal_error', maxErr.message);

	const nextSortOrder = (maxRow?.sort_order ?? -1) + 1;

	const { data, error } = await supabase
		.from('goal_modules')
		.insert({
			milestone_id: body.milestone_id,
			title: body.title.trim(),
			description: (body.description as string | null | undefined) ?? null,
			status,
			sort_order: nextSortOrder
		})
		.select(MODULE_COLS)
		.single();

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson(data, 201);
};
