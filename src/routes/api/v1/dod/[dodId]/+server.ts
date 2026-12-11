import type { RequestHandler } from './$types';
import type { Database } from '$lib/types/database.types';
import {
	apiError,
	apiJson,
	authenticateGoalToken,
	DOD_COLS,
	parseJsonBody,
	parsePositiveIntId,
	verifyGoalScope
} from '$lib/server/goal-api-auth';

export const PATCH: RequestHandler = async ({ params, request }) => {
	const authResult = await authenticateGoalToken(request, 'read_write');
	if (!authResult.ok) return authResult.response;

	const dodId = parsePositiveIntId(params.dodId, 'dodId');
	if (!dodId) {
		return apiError(400, 'invalid_id', 'Invalid dodId');
	}

	const bodyResult = await parseJsonBody(request);
	if (!bodyResult.ok) return bodyResult.response;
	const body = bodyResult.data;

	const { auth, supabase } = authResult;
	const { data: existing, error: fetchErr } = await supabase
		.from('definition_of_done_items')
		.select('id, goal_id')
		.eq('id', dodId)
		.maybeSingle();

	if (fetchErr) return apiError(500, 'internal_error', fetchErr.message);
	if (!existing) return apiError(404, 'not_found', 'Definition of Done item not found');

	const scopeErr = verifyGoalScope(auth, existing.goal_id);
	if (scopeErr) return scopeErr;

	const updates: Database['public']['Tables']['definition_of_done_items']['Update'] = {};

	if ('criterion' in body) {
		if (typeof body.criterion !== 'string' || body.criterion.trim().length === 0) {
			return apiError(400, 'invalid_criterion', 'criterion must be a non-empty string');
		}
		updates.criterion = body.criterion.trim();
	}

	if ('milestone_id' in body) {
		if (body.milestone_id === null) {
			updates.milestone_id = null;
		} else if (
			typeof body.milestone_id === 'number' &&
			Number.isInteger(body.milestone_id) &&
			body.milestone_id > 0
		) {
			const { data: milestone, error: msErr } = await supabase
				.from('milestones')
				.select('id, goal_id')
				.eq('id', body.milestone_id)
				.maybeSingle();

			if (msErr) return apiError(500, 'internal_error', msErr.message);
			if (!milestone) return apiError(404, 'not_found', 'Milestone not found');
			if (milestone.goal_id !== auth.goalId) {
				return apiError(403, 'forbidden', 'milestone_id does not belong to this goal');
			}
			updates.milestone_id = body.milestone_id;
		} else {
			return apiError(400, 'invalid_milestone_id', 'milestone_id must be a positive integer or null');
		}
	}

	if ('sort_order' in body) {
		if (typeof body.sort_order !== 'number' || !Number.isInteger(body.sort_order)) {
			return apiError(400, 'invalid_sort_order', 'sort_order must be an integer');
		}
		updates.sort_order = body.sort_order;
	}

	if ('is_done' in body) {
		if (typeof body.is_done !== 'boolean') {
			return apiError(400, 'invalid_is_done', 'is_done must be a boolean');
		}
		updates.is_done = body.is_done;
		if (body.is_done) {
			updates.completed_at = new Date().toISOString();
			updates.completed_by = 'agent';
		} else {
			updates.completed_at = null;
			updates.completed_by = null;
		}
	}

	if (Object.keys(updates).length === 0) {
		return apiError(400, 'empty_update', 'No valid fields provided to update');
	}

	const { data, error } = await supabase
		.from('definition_of_done_items')
		.update(updates)
		.eq('id', dodId)
		.eq('goal_id', auth.goalId)
		.select(DOD_COLS)
		.single();

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson(data);
};

export const DELETE: RequestHandler = async ({ params, request }) => {
	const authResult = await authenticateGoalToken(request, 'read_write');
	if (!authResult.ok) return authResult.response;

	const dodId = parsePositiveIntId(params.dodId, 'dodId');
	if (!dodId) {
		return apiError(400, 'invalid_id', 'Invalid dodId');
	}

	const { auth, supabase } = authResult;
	const { data: existing, error: fetchErr } = await supabase
		.from('definition_of_done_items')
		.select('id, goal_id')
		.eq('id', dodId)
		.maybeSingle();

	if (fetchErr) return apiError(500, 'internal_error', fetchErr.message);
	if (!existing) return apiError(404, 'not_found', 'Definition of Done item not found');

	const scopeErr = verifyGoalScope(auth, existing.goal_id);
	if (scopeErr) return scopeErr;

	const { error } = await supabase
		.from('definition_of_done_items')
		.delete()
		.eq('id', dodId)
		.eq('goal_id', auth.goalId);

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson({ deleted: true, id: dodId });
};
