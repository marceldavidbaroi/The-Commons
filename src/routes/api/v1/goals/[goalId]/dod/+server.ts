import type { RequestHandler } from './$types';
import {
	apiError,
	apiJson,
	authenticateGoalToken,
	DOD_COLS,
	parseJsonBody,
	parsePositiveIntId,
	verifyGoalScope
} from '$lib/server/goal-api-auth';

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

	if (typeof body.criterion !== 'string' || body.criterion.trim().length === 0) {
		return apiError(400, 'invalid_criterion', 'criterion is required');
	}

	let milestoneId: number | null = null;
	if (body.milestone_id !== undefined && body.milestone_id !== null) {
		if (
			typeof body.milestone_id !== 'number' ||
			!Number.isInteger(body.milestone_id) ||
			body.milestone_id <= 0
		) {
			return apiError(400, 'invalid_milestone_id', 'milestone_id must be a positive integer or null');
		}
		milestoneId = body.milestone_id;
	}

	const { auth, supabase } = authResult;

	const { data: goal, error: goalErr } = await supabase
		.from('goals')
		.select('id')
		.eq('id', goalId)
		.eq('user_id', auth.userId)
		.maybeSingle();

	if (goalErr) return apiError(500, 'internal_error', goalErr.message);
	if (!goal) return apiError(404, 'not_found', 'Goal not found');

	if (milestoneId !== null) {
		const { data: milestone, error: msErr } = await supabase
			.from('milestones')
			.select('id, goal_id')
			.eq('id', milestoneId)
			.maybeSingle();

		if (msErr) return apiError(500, 'internal_error', msErr.message);
		if (!milestone) return apiError(404, 'not_found', 'Milestone not found');
		if (milestone.goal_id !== goalId) {
			return apiError(403, 'forbidden', 'milestone_id does not belong to this goal');
		}
	}

	const { data: maxRow, error: maxErr } = await supabase
		.from('definition_of_done_items')
		.select('sort_order')
		.eq('goal_id', goalId)
		.order('sort_order', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (maxErr) return apiError(500, 'internal_error', maxErr.message);

	const nextSortOrder = (maxRow?.sort_order ?? -1) + 1;

	const { data, error } = await supabase
		.from('definition_of_done_items')
		.insert({
			goal_id: goalId,
			milestone_id: milestoneId,
			criterion: body.criterion.trim(),
			sort_order: nextSortOrder
		})
		.select(DOD_COLS)
		.single();

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson(data, 201);
};
