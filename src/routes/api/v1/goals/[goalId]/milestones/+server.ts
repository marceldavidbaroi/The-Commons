import type { RequestHandler } from './$types';
import {
	apiError,
	apiJson,
	authenticateGoalToken,
	MILESTONE_COLS,
	parseJsonBody,
	parsePositiveIntId,
	VALID_MILESTONE_STATUSES,
	verifyGoalScope
} from '$lib/server/goal-api-auth';
import type { MilestoneStatus } from '$lib/types/goals';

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

	if (typeof body.title !== 'string' || body.title.trim().length === 0) {
		return apiError(400, 'invalid_title', 'title is required');
	}

	const status: MilestoneStatus =
		typeof body.status === 'string' ? (body.status as MilestoneStatus) : 'locked';
	if (!VALID_MILESTONE_STATUSES.includes(status)) {
		return apiError(400, 'invalid_status', 'Invalid milestone status');
	}

	if (body.start_date !== undefined && body.start_date !== null && typeof body.start_date !== 'string') {
		return apiError(400, 'invalid_start_date', 'start_date must be a date string or null');
	}
	if (body.due_date !== undefined && body.due_date !== null && typeof body.due_date !== 'string') {
		return apiError(400, 'invalid_due_date', 'due_date must be a date string or null');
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

	const { data: maxRow, error: maxErr } = await supabase
		.from('milestones')
		.select('sort_order')
		.eq('goal_id', goalId)
		.order('sort_order', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (maxErr) return apiError(500, 'internal_error', maxErr.message);

	const nextSortOrder = (maxRow?.sort_order ?? -1) + 1;

	const { data, error } = await supabase
		.from('milestones')
		.insert({
			goal_id: goalId,
			title: body.title.trim(),
			start_date: (body.start_date as string | null | undefined) ?? null,
			due_date: (body.due_date as string | null | undefined) ?? null,
			status,
			passed_at: status === 'passed' ? new Date().toISOString() : null,
			sort_order: nextSortOrder
		})
		.select(MILESTONE_COLS)
		.single();

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson(data, 201);
};
