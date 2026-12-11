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
import type { Database } from '$lib/types/database.types';
import type { GoalModuleStatus } from '$lib/types/goals';

async function loadModuleGoalId(
	supabase: Parameters<typeof authenticateGoalToken>[2] extends infer T ? NonNullable<T> : never,
	moduleId: number
): Promise<{ goalId: number } | { errorResponse: Response }> {
	const { data, error } = await supabase
		.from('goal_modules')
		.select('id, milestones!inner(goal_id)')
		.eq('id', moduleId)
		.maybeSingle();

	if (error) return { errorResponse: apiError(500, 'internal_error', error.message) };
	if (!data) return { errorResponse: apiError(404, 'not_found', 'Module not found') };

	const ms = data.milestones as unknown as { goal_id: number };
	return { goalId: ms.goal_id };
}

export const PATCH: RequestHandler = async ({ params, request }) => {
	const authResult = await authenticateGoalToken(request, 'read_write');
	if (!authResult.ok) return authResult.response;

	const moduleId = parsePositiveIntId(params.moduleId, 'moduleId');
	if (!moduleId) {
		return apiError(400, 'invalid_id', 'Invalid moduleId');
	}

	const bodyResult = await parseJsonBody(request);
	if (!bodyResult.ok) return bodyResult.response;
	const body = bodyResult.data;

	const { auth, supabase } = authResult;
	const ownerResult = await loadModuleGoalId(supabase, moduleId);
	if ('errorResponse' in ownerResult) return ownerResult.errorResponse;

	const scopeErr = verifyGoalScope(auth, ownerResult.goalId);
	if (scopeErr) return scopeErr;

	const updates: Database['public']['Tables']['goal_modules']['Update'] = {};

	if ('title' in body) {
		if (typeof body.title !== 'string' || body.title.trim().length === 0) {
			return apiError(400, 'invalid_title', 'title must be a non-empty string');
		}
		updates.title = body.title.trim();
	}

	if ('description' in body) {
		if (body.description !== null && typeof body.description !== 'string') {
			return apiError(400, 'invalid_description', 'description must be a string or null');
		}
		updates.description = body.description;
	}

	if ('sort_order' in body) {
		if (typeof body.sort_order !== 'number' || !Number.isInteger(body.sort_order)) {
			return apiError(400, 'invalid_sort_order', 'sort_order must be an integer');
		}
		updates.sort_order = body.sort_order;
	}

	if ('status' in body) {
		if (
			typeof body.status !== 'string' ||
			!VALID_MODULE_STATUSES.includes(body.status as GoalModuleStatus)
		) {
			return apiError(400, 'invalid_status', 'Invalid module status');
		}
		updates.status = body.status;
	}

	if (Object.keys(updates).length === 0) {
		return apiError(400, 'empty_update', 'No valid fields provided to update');
	}

	const { data, error } = await supabase
		.from('goal_modules')
		.update(updates)
		.eq('id', moduleId)
		.select(MODULE_COLS)
		.single();

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson(data);
};

export const DELETE: RequestHandler = async ({ params, request }) => {
	const authResult = await authenticateGoalToken(request, 'read_write');
	if (!authResult.ok) return authResult.response;

	const moduleId = parsePositiveIntId(params.moduleId, 'moduleId');
	if (!moduleId) {
		return apiError(400, 'invalid_id', 'Invalid moduleId');
	}

	const { auth, supabase } = authResult;
	const ownerResult = await loadModuleGoalId(supabase, moduleId);
	if ('errorResponse' in ownerResult) return ownerResult.errorResponse;

	const scopeErr = verifyGoalScope(auth, ownerResult.goalId);
	if (scopeErr) return scopeErr;

	const { error } = await supabase.from('goal_modules').delete().eq('id', moduleId);

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson({ deleted: true, id: moduleId });
};
