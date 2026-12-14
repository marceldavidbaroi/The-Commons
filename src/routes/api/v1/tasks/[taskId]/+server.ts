import type { RequestHandler } from './$types';
import {
	apiError,
	apiJson,
	authenticateGoalToken,
	parseJsonBody,
	parsePositiveIntId,
	TASK_COLS,
	VALID_TASK_PRIORITIES,
	VALID_TASK_STATUSES,
	VALID_TASK_TAGS,
	verifyGoalScope
} from '$lib/server/goal-api-auth';
import type { GoalTaskPriority, GoalTaskStatus, GoalTaskTag } from '$lib/types/goals';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';

async function loadTaskGoalId(
	supabase: SupabaseClient<Database>,
	taskId: number
): Promise<{ goalId: number } | { errorResponse: Response }> {
	const { data, error } = await supabase
		.from('goal_tasks')
		.select('id, goal_modules!inner(id, milestones!inner(goal_id))')
		.eq('id', taskId)
		.maybeSingle();

	if (error) return { errorResponse: apiError(500, 'internal_error', error.message) };
	if (!data) return { errorResponse: apiError(404, 'not_found', 'Task not found') };

	const mod = data.goal_modules as unknown as { milestones: { goal_id: number } };
	return { goalId: mod.milestones.goal_id };
}

export const PATCH: RequestHandler = async ({ params, request }) => {
	const authResult = await authenticateGoalToken(request, 'read_write');
	if (!authResult.ok) return authResult.response;

	const taskId = parsePositiveIntId(params.taskId, 'taskId');
	if (!taskId) {
		return apiError(400, 'invalid_id', 'Invalid taskId');
	}

	const bodyResult = await parseJsonBody(request);
	if (!bodyResult.ok) return bodyResult.response;
	const body = bodyResult.data;

	const { auth, supabase } = authResult;
	const ownerResult = await loadTaskGoalId(supabase, taskId);
	if ('errorResponse' in ownerResult) return ownerResult.errorResponse;

	const scopeErr = verifyGoalScope(auth, ownerResult.goalId);
	if (scopeErr) return scopeErr;

	const updates: Database['public']['Tables']['goal_tasks']['Update'] = {};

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

	if ('acceptance_note' in body) {
		if (body.acceptance_note !== null && typeof body.acceptance_note !== 'string') {
			return apiError(400, 'invalid_acceptance_note', 'acceptance_note must be a string or null');
		}
		updates.acceptance_note = body.acceptance_note;
	}

	if ('resolution_note' in body) {
		if (body.resolution_note !== null && typeof body.resolution_note !== 'string') {
			return apiError(400, 'invalid_resolution_note', 'resolution_note must be a string or null');
		}
		updates.resolution_note = body.resolution_note;
	}

	if ('external_ref' in body) {
		if (body.external_ref !== null && typeof body.external_ref !== 'string') {
			return apiError(400, 'invalid_external_ref', 'external_ref must be a string or null');
		}
		updates.external_ref = body.external_ref;
	}

	if ('due_date' in body) {
		if (body.due_date !== null && typeof body.due_date !== 'string') {
			return apiError(400, 'invalid_due_date', 'due_date must be a date string or null');
		}
		updates.due_date = body.due_date;
	}

	if ('estimated_minutes' in body) {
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
		updates.estimated_minutes = body.estimated_minutes;
	}

	if ('actual_minutes' in body) {
		if (
			body.actual_minutes !== null &&
			(typeof body.actual_minutes !== 'number' ||
				!Number.isInteger(body.actual_minutes) ||
				body.actual_minutes < 0)
		) {
			return apiError(
				400,
				'invalid_actual_minutes',
				'actual_minutes must be a non-negative integer or null'
			);
		}
		updates.actual_minutes = body.actual_minutes;
	}

	if ('sort_order' in body) {
		if (typeof body.sort_order !== 'number' || !Number.isInteger(body.sort_order)) {
			return apiError(400, 'invalid_sort_order', 'sort_order must be an integer');
		}
		updates.sort_order = body.sort_order;
	}

	if ('module_id' in body) {
		if (
			typeof body.module_id !== 'number' ||
			!Number.isInteger(body.module_id) ||
			body.module_id <= 0
		) {
			return apiError(400, 'invalid_module_id', 'module_id must be a positive integer');
		}
		const { data: targetMod, error: modErr } = await supabase
			.from('goal_modules')
			.select('id, milestones!inner(goal_id)')
			.eq('id', body.module_id)
			.maybeSingle();

		if (modErr) return apiError(500, 'internal_error', modErr.message);
		if (!targetMod) return apiError(404, 'not_found', 'Target module not found');

		const ms = targetMod.milestones as unknown as { goal_id: number };
		if (ms.goal_id !== auth.goalId) {
			return apiError(403, 'forbidden', 'Target module_id does not belong to this goal');
		}
		updates.module_id = body.module_id;
	}

	if ('tag' in body) {
		if (
			typeof body.tag !== 'string' ||
			!VALID_TASK_TAGS.includes(body.tag as GoalTaskTag)
		) {
			return apiError(400, 'invalid_tag', 'Invalid task tag');
		}
		updates.tag = body.tag;
	}

	if ('priority' in body) {
		if (
			typeof body.priority !== 'string' ||
			!VALID_TASK_PRIORITIES.includes(body.priority as GoalTaskPriority)
		) {
			return apiError(400, 'invalid_priority', 'Invalid task priority');
		}
		updates.priority = body.priority;
	}

	if ('status' in body) {
		if (
			typeof body.status !== 'string' ||
			!VALID_TASK_STATUSES.includes(body.status as GoalTaskStatus)
		) {
			return apiError(400, 'invalid_status', 'Invalid task status');
		}
		updates.status = body.status;
		updates.completed_at = body.status === 'done' ? new Date().toISOString() : null;
	}

	if (Object.keys(updates).length === 0) {
		return apiError(400, 'empty_update', 'No valid fields provided to update');
	}

	const { data, error } = await supabase
		.from('goal_tasks')
		.update(updates)
		.eq('id', taskId)
		.select(TASK_COLS)
		.single();

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson(data);
};

export const DELETE: RequestHandler = async ({ params, request }) => {
	const authResult = await authenticateGoalToken(request, 'read_write');
	if (!authResult.ok) return authResult.response;

	const taskId = parsePositiveIntId(params.taskId, 'taskId');
	if (!taskId) {
		return apiError(400, 'invalid_id', 'Invalid taskId');
	}

	const { auth, supabase } = authResult;
	const ownerResult = await loadTaskGoalId(supabase, taskId);
	if ('errorResponse' in ownerResult) return ownerResult.errorResponse;

	const scopeErr = verifyGoalScope(auth, ownerResult.goalId);
	if (scopeErr) return scopeErr;

	const { data, error } = await supabase
		.from('goal_tasks')
		.update({ status: 'cut', completed_at: null })
		.eq('id', taskId)
		.select(TASK_COLS)
		.single();

	if (error) return apiError(500, 'internal_error', error.message);

	return apiJson(data);
};
