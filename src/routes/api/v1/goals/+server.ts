import type { RequestHandler } from './$types';
import {
	apiError,
	apiJson,
	authenticateGoalToken,
	GOAL_SUMMARY_COLS,
	VALID_GOAL_STATUSES
} from '$lib/server/goal-api-auth';
import type { GoalStatus } from '$lib/types/goals';

interface GoalsCursorPayload {
	created_at: string;
	id: number;
}

function encodeCursor(cursor: GoalsCursorPayload): string {
	return btoa(JSON.stringify(cursor));
}

function decodeCursor(raw: string): GoalsCursorPayload | null {
	try {
		const decoded = JSON.parse(atob(raw)) as Partial<GoalsCursorPayload>;
		if (
			typeof decoded.created_at === 'string' &&
			decoded.created_at.length > 0 &&
			typeof decoded.id === 'number' &&
			Number.isSafeInteger(decoded.id) &&
			decoded.id > 0
		) {
			return { created_at: decoded.created_at, id: decoded.id };
		}
		return null;
	} catch {
		return null;
	}
}

export const GET: RequestHandler = async ({ request, url }) => {
	const authResult = await authenticateGoalToken(request, 'read');
	if (!authResult.ok) return authResult.response;

	const { auth, supabase } = authResult;

	const statusParam = url.searchParams.get('status');
	if (statusParam && !VALID_GOAL_STATUSES.includes(statusParam as GoalStatus)) {
		return apiError(400, 'invalid_status', 'Invalid goal status filter');
	}

	const projectKeyParam = url.searchParams.get('project_key');
	const cursorParam = url.searchParams.get('cursor');
	let cursor: GoalsCursorPayload | null = null;
	if (cursorParam) {
		cursor = decodeCursor(cursorParam);
		if (!cursor) {
			return apiError(400, 'invalid_cursor', 'Malformed cursor parameter');
		}
	}

	const limitParam = url.searchParams.get('limit');
	let limit = 20;
	if (limitParam !== null) {
		const parsedLimit = Number(limitParam);
		if (!Number.isInteger(parsedLimit) || parsedLimit < 1) {
			return apiError(400, 'invalid_limit', 'limit must be a positive integer');
		}
		limit = Math.min(parsedLimit, 50);
	}

	let query = supabase
		.from('goal_summaries')
		.select(GOAL_SUMMARY_COLS)
		.eq('user_id', auth.userId)
		.eq('id', auth.goalId);

	if (statusParam) {
		query = query.eq('status', statusParam);
	}

	if (projectKeyParam) {
		query = query.eq('project_key', projectKeyParam);
	}

	if (cursor) {
		query = query.or(
			`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`
		);
	}

	const { data, error } = await query
		.order('created_at', { ascending: false })
		.order('id', { ascending: false })
		.limit(limit + 1);

	if (error) {
		return apiError(500, 'internal_error', error.message);
	}

	const rows = data ?? [];
	const hasMore = rows.length > limit;
	const items = hasMore ? rows.slice(0, limit) : rows;
	const lastItem = items.at(-1);
	const nextCursor =
		hasMore && lastItem?.created_at && lastItem.id
			? encodeCursor({ created_at: lastItem.created_at, id: lastItem.id })
			: null;

	return apiJson({
		items,
		next_cursor: nextCursor,
		has_more: hasMore
	});
};
