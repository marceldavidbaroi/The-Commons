import { describe, expect, it, vi } from 'vitest';
import {
	fetchGoalApiTokens,
	provisionGoalApiToken,
	revokeGoalApiToken,
	updateGoalProjectKey
} from './goal-tokens-service';
import { createGoal, createGoalTask, deleteArchivedGoal, toggleDodItem } from './goals-service';

function createChainMock(result: { data: unknown; error: unknown }) {
	const chain: Record<string, unknown> = {
		select: vi.fn(() => chain),
		insert: vi.fn(() => chain),
		update: vi.fn(() => chain),
		eq: vi.fn(() => chain),
		is: vi.fn(() => chain),
		order: vi.fn(() => chain),
		limit: vi.fn(() => Promise.resolve(result)),
		single: vi.fn(() => Promise.resolve(result))
	};
	return {
		from: vi.fn(() => chain),
		rpc: vi.fn(() => Promise.resolve(result)),
		_chain: chain
	};
}

describe('goal-tokens-service', () => {
	it('fetches active tokens with explicit columns and limit 20', async () => {
		const mockRow = {
			id: 1,
			user_id: 'u1',
			goal_id: 5,
			project_key: 'proj-a',
			label: 'CI key',
			token_prefix: 'tc_goal_abcd',
			scope: 'read_write',
			last_used_at: null,
			expires_at: null,
			revoked_at: null,
			created_at: '2026-12-11T00:00:00Z'
		};
		const client = createChainMock({ data: [mockRow], error: null });

		const tokens = await fetchGoalApiTokens(5, client as never);
		expect(tokens).toEqual([mockRow]);
		expect(client.from).toHaveBeenCalledWith('goal_api_tokens');
		expect(client._chain.is).toHaveBeenCalledWith('revoked_at', null);
		expect(client._chain.limit).toHaveBeenCalledWith(20);
	});

	it('provisions a token via provision_goal_api_token RPC', async () => {
		const provisioned = {
			id: 2,
			token: 'tc_goal_secret123',
			token_prefix: 'tc_goal_secr',
			label: 'Repo Key',
			scope: 'read',
			created_at: '2026-12-11T00:00:00Z'
		};
		const client = createChainMock({ data: [provisioned], error: null });

		const res = await provisionGoalApiToken(5, 'Repo Key', 'read', client as never);
		expect(res).toEqual(provisioned);
		expect(client.rpc).toHaveBeenCalledWith('provision_goal_api_token', {
			p_goal_id: 5,
			p_label: 'Repo Key',
			p_scope: 'read'
		});
	});

	it('revokes a token via revoke_goal_api_token RPC', async () => {
		const client = createChainMock({ data: null, error: null });
		await revokeGoalApiToken(2, client as never);
		expect(client.rpc).toHaveBeenCalledWith('revoke_goal_api_token', { p_token_id: 2 });
	});

	it('updates goal project_key', async () => {
		const updated = { id: 5, project_key: 'new-slug', updated_at: '2026-12-11T01:00:00Z' };
		const client = createChainMock({ data: updated, error: null });
		const res = await updateGoalProjectKey(5, 'new-slug', client as never);
		expect(res).toEqual(updated);
	});
});

describe('Phase 3 goals-service extensions', () => {
	it('creates a goal with optional project_key', async () => {
		const summary = {
			id: 1,
			user_id: 'u1',
			title: 'My Goal',
			project_key: 'my-goal',
			north_star: null,
			start_date: null,
			target_end_date: null,
			weekly_hours_budget: null,
			status: 'draft',
			created_at: '2026-12-11T00:00:00Z',
			updated_at: '2026-12-11T00:00:00Z'
		};
		const client = createChainMock({ data: summary, error: null });
		const res = await createGoal('My Goal', 'u1', client as never, 'my-goal');
		expect(res.project_key).toBe('my-goal');
		expect(client._chain.insert).toHaveBeenCalledWith({
			user_id: 'u1',
			title: 'My Goal',
			status: 'draft',
			project_key: 'my-goal'
		});
	});

	it('creates a goal task with optional description', async () => {
		const task = {
			id: 10,
			module_id: 3,
			title: 'Fix bug',
			description: 'Detailed repro',
			acceptance_note: null,
			resolution_note: null,
			external_ref: null,
			source: 'web',
			estimated_minutes: 30,
			actual_minutes: null,
			status: 'todo',
			due_date: null,
			completed_at: null,
			sort_order: 0,
			created_at: '2026-12-11T00:00:00Z',
			updated_at: '2026-12-11T00:00:00Z'
		};
		const client = createChainMock({ data: task, error: null });
		const res = await createGoalTask(3, 'Fix bug', 30, 0, client as never, 'Detailed repro');
		expect(res.description).toBe('Detailed repro');
		expect(client._chain.insert).toHaveBeenCalledWith(
			expect.objectContaining({ description: 'Detailed repro' })
		);
	});

	it('toggles DoD item completion as human', async () => {
		const dod = {
			id: 8,
			goal_id: 1,
			milestone_id: null,
			criterion: 'All tests pass',
			sort_order: 0,
			is_done: true,
			completed_at: '2026-12-11T00:00:00Z',
			completed_by: 'human'
		};
		const client = createChainMock({ data: dod, error: null });
		const res = await toggleDodItem(8, true, client as never);
		expect(res.completed_by).toBe('human');
		expect(client._chain.update).toHaveBeenCalledWith(
			expect.objectContaining({
				is_done: true,
				completed_by: 'human',
				completed_at: expect.any(String)
			})
		);
	});

	it('deletes an archived goal and rejects non-archived goals', async () => {
		const chain: Record<string, unknown> = {
			delete: vi.fn(() => chain),
			eq: vi.fn(() => chain),
			select: vi.fn(() => chain),
			maybeSingle: vi.fn(() => Promise.resolve({ data: { id: 12 }, error: null }))
		};
		const okClient = { from: vi.fn(() => chain) };
		await expect(deleteArchivedGoal(12, okClient as never)).resolves.toBeUndefined();
		expect(chain.eq).toHaveBeenCalledWith('id', 12);
		expect(chain.eq).toHaveBeenCalledWith('status', 'archived');

		const notArchivedChain: Record<string, unknown> = {
			delete: vi.fn(() => notArchivedChain),
			eq: vi.fn(() => notArchivedChain),
			select: vi.fn(() => notArchivedChain),
			maybeSingle: vi.fn(() => Promise.resolve({ data: null, error: null }))
		};
		const failClient = { from: vi.fn(() => notArchivedChain) };
		await expect(deleteArchivedGoal(12, failClient as never)).rejects.toThrow(
			'Only archived goals can be deleted.'
		);
	});
});
