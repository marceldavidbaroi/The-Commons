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
import type { Database } from '$lib/types/database.types';
import type { MilestoneStatus } from '$lib/types/goals';

export const PATCH: RequestHandler = async ({ params, request }) => {
	const authResult = await authenticateGoalToken(request, 'read_write');
	if (!authResult.ok) return authResult.response;

	const milestoneId = parsePositiveIntId(params.milestoneId, 'milestoneId');
	if (!milestoneId) {
		return apiError(400, 'invalid_id', 'Invalid milestoneId');
	}

	const bodyResult = await parseJsonBody(request);
	if (!bodyResult.ok) return bodyResult.response;
	const body = bodyResult.data;

	const { auth, supabase } = authResult;
	const { data: existing, error: fetchErr } = await supabase
		.from('milestones')
		.select('id, goal_id')
		.eq('id', milestoneId)
		.maybeSingle();

	if (fetchErr) return apiError(500, 'internal_error', fetchErr.message);
	if (!existing) return apiError(404, 'not_found', 'Milestone not found');

	const scopeErr = verifyGoalScope(auth, existing.goal_id);
	if (scopeErr) return scopeErr;

	const updates: Database['public']['Tables']['milestones']['Update'] = {};

	if ('title' in body) {
		if (typeof body.title !== 'string' || body.title.trim().length === 0) {
			return apiError(400, 'invalid_title', 'title must be a non-empty string');
		}
		updates.title = body.title.trim();
	}

	if ('sort_order' in body) {
		if (typeof body.sort_order !== 'number' || !Number.isInteger(body.sort_order)) {
			return apiError(400, 'invalid_sort_order', 'sort_order must be an integer');
		}
		updates.sort_order = body.sort_order;
	}

	if ('start_date' in body) {
		if (body.start_date !== null && typeof body.start_date !== 'string') {
			return apiError(400, 'invalid_start_date', 'start_date must be a date string or null');
		}
		updates.start_date = body.start_date;
	}

	if ('due_date' in body) {
		if (body.due_date !== null && typeof body.due_date !== 'string') {
			return apiError(400, 'invalid_due_date', 'due_date must be a date string or null');
		}
		updates.due_date = body.due_date;
	}

	if ('retrospective_note' in body) {
		if (body.retrospective_note !== null && typeof body.retrospective_note !== 'string') {
			return apiError(
				400,
				'invalid_retrospective_note',
				'retrospective_note must be a string or null'
			);
		}
		updates.retrospective_note = body.retrospective_note;
	}

	if ('status' in body) {
		if (
			typeof body.status !== 'string' ||
			!VALID_MILESTONE_STATUSES.includes(body.status as MilestoneStatus)
		) {
			return apiError(400, 'invalid_status', 'Invalid milestone status');
		}
		updates.status = body.status;
		updates.passed_at = body.status === 'passed' ? new Date().toISOString() : null;
	}

	if (Object.keys(updates).length === 0) {
		return apiError(400, 'empty_update', 'No valid fields provided to update');
	}

	const { data, error } = await supabase
		.from('milestones')
		.update(updates)
		.eq('id', milestoneId)
		.eq('goal_id', auth.goalId)
		.select(MILESTONE_COLS)
		.single();

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson(data);
};

export const DELETE: RequestHandler = async ({ params, request }) => {
	const authResult = await authenticateGoalToken(request, 'read_write');
	if (!authResult.ok) return authResult.response;

	const milestoneId = parsePositiveIntId(params.milestoneId, 'milestoneId');
	if (!milestoneId) {
		return apiError(400, 'invalid_id', 'Invalid milestoneId');
	}

	const { auth, supabase } = authResult;
	const { data: existing, error: fetchErr } = await supabase
		.from('milestones')
		.select('id, goal_id')
		.eq('id', milestoneId)
		.maybeSingle();

	if (fetchErr) return apiError(500, 'internal_error', fetchErr.message);
	if (!existing) return apiError(404, 'not_found', 'Milestone not found');

	const scopeErr = verifyGoalScope(auth, existing.goal_id);
	if (scopeErr) return scopeErr;

	const { error } = await supabase
		.from('milestones')
		.delete()
		.eq('id', milestoneId)
		.eq('goal_id', auth.goalId);

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson({ deleted: true, id: milestoneId });
};
