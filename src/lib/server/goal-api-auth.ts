import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL } from '$env/static/public';
import { env } from '$env/dynamic/private';
import type { Database } from '$lib/types/database.types';
import {
	GOAL_TASK_PRIORITIES,
	GOAL_TASK_TAGS,
	type GoalApiTokenScope,
	type GoalModuleStatus,
	type GoalStatus,
	type GoalTaskPriority,
	type GoalTaskStatus,
	type GoalTaskTag,
	type MilestoneStatus
} from '$lib/types/goals';

export const GOAL_SUMMARY_COLS =
	'id, user_id, title, project_key, north_star, start_date, target_end_date, weekly_hours_budget, status, created_at, updated_at, total_milestones, passed_milestones';

export const GOAL_DETAIL_COLS =
	'id, user_id, title, project_key, north_star, final_outcome, start_date, target_end_date, weekly_hours_budget, status, created_at, updated_at';

export const MILESTONE_COLS =
	'id, goal_id, title, sort_order, start_date, due_date, status, passed_at, retrospective_note, updated_at';

export const DOD_COLS =
	'id, goal_id, milestone_id, criterion, sort_order, is_done, completed_at, completed_by, updated_at';

export const MODULE_COLS = 'id, milestone_id, title, description, sort_order, status, updated_at';

export const TASK_COLS =
	'id, module_id, title, description, acceptance_note, resolution_note, external_ref, source, tag, priority, estimated_minutes, actual_minutes, status, due_date, completed_at, sort_order, created_at, updated_at';

export const PROJECT_KEY_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const VALID_GOAL_STATUSES: readonly GoalStatus[] = [
	'draft',
	'active',
	'completed',
	'archived'
];
export const VALID_MILESTONE_STATUSES: readonly MilestoneStatus[] = [
	'locked',
	'in_progress',
	'passed',
	'slipped'
];
export const VALID_MODULE_STATUSES: readonly GoalModuleStatus[] = [
	'pending',
	'in_progress',
	'completed',
	'deferred'
];
export const VALID_TASK_STATUSES: readonly GoalTaskStatus[] = [
	'todo',
	'in_progress',
	'done',
	'cut'
];
export const VALID_TASK_TAGS: readonly GoalTaskTag[] = GOAL_TASK_TAGS;
export const VALID_TASK_PRIORITIES: readonly GoalTaskPriority[] = GOAL_TASK_PRIORITIES;

const LAST_USED_THROTTLE_MS = 5 * 60 * 1000;

export interface GoalApiAuthContext {
	tokenId: number;
	userId: string;
	goalId: number;
	projectKey: string | null;
	scope: GoalApiTokenScope;
}

export type AuthenticateGoalTokenResult =
	| { ok: true; auth: GoalApiAuthContext; supabase: SupabaseClient<Database> }
	| { ok: false; response: Response };

export function apiJson(data: unknown, status = 200): Response {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			'Content-Type': 'application/json'
		}
	});
}

export function apiError(status: number, code: string, message: string): Response {
	return apiJson({ error: { code, message } }, status);
}

export function createServiceSupabaseClient(): SupabaseClient<Database> {
	const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
	if (!PUBLIC_SUPABASE_URL || !serviceRoleKey) {
		throw new Error('Missing PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
	}
	return createClient<Database>(PUBLIC_SUPABASE_URL, serviceRoleKey, {
		auth: {
			persistSession: false,
			autoRefreshToken: false
		}
	});
}

export async function sha256Hex(value: string): Promise<string> {
	const bytes = new TextEncoder().encode(value);
	const digest = await crypto.subtle.digest('SHA-256', bytes);
	return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function authenticateGoalToken(
	request: Request,
	requiredScope: GoalApiTokenScope = 'read',
	clientOverride?: SupabaseClient<Database>
): Promise<AuthenticateGoalTokenResult> {
	const authHeader = request.headers.get('authorization');
	if (!authHeader) {
		return {
			ok: false,
			response: apiError(401, 'unauthorized', 'Missing Authorization header')
		};
	}

	const match = authHeader.match(/^Bearer\s+(tc_goal_[A-Za-z0-9_-]+)$/i);
	if (!match) {
		return {
			ok: false,
			response: apiError(401, 'unauthorized', 'Malformed Bearer token')
		};
	}

	const rawToken = match[1];
	let supabase: SupabaseClient<Database>;
	try {
		supabase = clientOverride ?? createServiceSupabaseClient();
	} catch {
		return {
			ok: false,
			response: apiError(500, 'server_misconfigured', 'Goal API server credentials not configured')
		};
	}

	const tokenHash = await sha256Hex(rawToken);
	const { data: tokenRow, error } = await supabase
		.from('goal_api_tokens')
		.select('id, user_id, goal_id, project_key, scope, last_used_at, expires_at, revoked_at')
		.eq('token_hash', tokenHash)
		.maybeSingle();

	if (error) {
		return {
			ok: false,
			response: apiError(500, 'internal_error', error.message)
		};
	}

	if (!tokenRow) {
		return {
			ok: false,
			response: apiError(401, 'invalid_token', 'Invalid API token')
		};
	}

	if (tokenRow.revoked_at) {
		return {
			ok: false,
			response: apiError(401, 'token_revoked', 'API token has been revoked')
		};
	}

	if (tokenRow.expires_at && new Date(tokenRow.expires_at).getTime() <= Date.now()) {
		return {
			ok: false,
			response: apiError(401, 'token_expired', 'API token has expired')
		};
	}

	const scope = tokenRow.scope as GoalApiTokenScope;
	if (requiredScope === 'read_write' && scope !== 'read_write') {
		return {
			ok: false,
			response: apiError(403, 'insufficient_scope', 'Token requires read_write scope')
		};
	}

	const nowMs = Date.now();
	const lastUsedMs = tokenRow.last_used_at ? new Date(tokenRow.last_used_at).getTime() : 0;
	if (!tokenRow.last_used_at || nowMs - lastUsedMs > LAST_USED_THROTTLE_MS) {
		await supabase
			.from('goal_api_tokens')
			.update({ last_used_at: new Date(nowMs).toISOString() })
			.eq('id', tokenRow.id);
	}

	return {
		ok: true,
		auth: {
			tokenId: tokenRow.id,
			userId: tokenRow.user_id,
			goalId: tokenRow.goal_id,
			projectKey: tokenRow.project_key,
			scope
		},
		supabase
	};
}

export function parsePositiveIntId(raw: string | undefined, label = 'id'): number | null {
	if (!raw || !/^\d+$/.test(raw)) return null;
	const parsed = Number(raw);
	if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
	return parsed;
}

export async function parseJsonBody(
	request: Request
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; response: Response }> {
	try {
		const parsed = await request.json();
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
			return {
				ok: false,
				response: apiError(400, 'invalid_json', 'Request body must be a JSON object')
			};
		}
		return { ok: true, data: parsed as Record<string, unknown> };
	} catch {
		return {
			ok: false,
			response: apiError(400, 'invalid_json', 'Invalid JSON request body')
		};
	}
}

export function verifyGoalScope(auth: GoalApiAuthContext, goalId: number): Response | null {
	if (auth.goalId !== goalId) {
		return apiError(403, 'forbidden', 'Token is not scoped to this goal');
	}
	return null;
}

export function isUniqueViolation(error: { code?: string } | null): boolean {
	return error?.code === '23505';
}
