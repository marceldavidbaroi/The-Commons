import { getSupabaseClient } from '$lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import type {
	GoalApiToken,
	GoalApiTokenScope,
	ProvisionedGoalApiToken
} from '$lib/types/goals';

const GOAL_API_TOKEN_COLS =
	'id, user_id, goal_id, project_key, label, token_prefix, scope, last_used_at, expires_at, revoked_at, created_at';

function getClient(client?: SupabaseClient<Database>): SupabaseClient<Database> {
	return client || getSupabaseClient();
}

/**
 * Fetch active (non-revoked) API tokens for a goal (batch size 20).
 */
export async function fetchGoalApiTokens(
	goalId: number,
	customClient?: SupabaseClient<Database>
): Promise<GoalApiToken[]> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('goal_api_tokens')
		.select(GOAL_API_TOKEN_COLS)
		.eq('goal_id', goalId)
		.is('revoked_at', null)
		.order('created_at', { ascending: false })
		.order('id', { ascending: false })
		.limit(20);

	if (error) throw error;
	return (data ?? []) as GoalApiToken[];
}

/**
 * Provision a new scoped API token via security definer RPC.
 * Returns the raw token once for one-time display.
 */
export async function provisionGoalApiToken(
	goalId: number,
	label = 'Auto-generated project key',
	scope: GoalApiTokenScope = 'read_write',
	customClient?: SupabaseClient<Database>
): Promise<ProvisionedGoalApiToken> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase.rpc('provision_goal_api_token', {
		p_goal_id: goalId,
		p_label: label,
		p_scope: scope
	});

	if (error) throw error;
	const row = Array.isArray(data) ? data[0] : data;
	if (!row) {
		throw new Error('Failed to provision goal API token');
	}
	return row as ProvisionedGoalApiToken;
}

/**
 * Revoke a specific API token by ID via security definer RPC.
 */
export async function revokeGoalApiToken(
	tokenId: number,
	customClient?: SupabaseClient<Database>
): Promise<void> {
	const supabase = getClient(customClient);
	const { error } = await supabase.rpc('revoke_goal_api_token', {
		p_token_id: tokenId
	});
	if (error) throw error;
}

/**
 * Update a goal's project_key slug and return the updated fields.
 */
export async function updateGoalProjectKey(
	goalId: number,
	projectKey: string | null,
	customClient?: SupabaseClient<Database>
): Promise<{ id: number; project_key: string | null; updated_at: string }> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('goals')
		.update({ project_key: projectKey })
		.eq('id', goalId)
		.select('id, project_key, updated_at')
		.single();

	if (error) throw error;
	return data as { id: number; project_key: string | null; updated_at: string };
}
