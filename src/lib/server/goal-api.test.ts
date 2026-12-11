import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	authenticateGoalToken,
	sha256Hex
} from './goal-api-auth';

// Mock $env modules so route handlers can be imported in Vitest
vi.mock('$env/static/public', () => ({
	PUBLIC_SUPABASE_URL: 'https://example.supabase.co'
}));

vi.mock('$env/dynamic/private', () => ({
	env: {
		SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key'
	}
}));

type QueryResult = { data: unknown; error: { message: string; code?: string } | null };

function createMockSupabase(resolver: (table: string, state: MockQueryState) => QueryResult) {
	return {
		from(table: string) {
			const state: MockQueryState = {
				table,
				op: 'select',
				filters: [],
				payload: null,
				orders: [],
				limitCount: null
			};
			const chain = {
				select(cols?: string) {
					state.selectCols = cols;
					return chain;
				},
				insert(payload: unknown) {
					state.op = 'insert';
					state.payload = payload;
					return chain;
				},
				update(payload: unknown) {
					state.op = 'update';
					state.payload = payload;
					return chain;
				},
				delete() {
					state.op = 'delete';
					return chain;
				},
				eq(col: string, val: unknown) {
					state.filters.push({ op: 'eq', col, val });
					return chain;
				},
				neq(col: string, val: unknown) {
					state.filters.push({ op: 'neq', col, val });
					return chain;
				},
				in(col: string, val: unknown[]) {
					state.filters.push({ op: 'in', col, val });
					return chain;
				},
				gt(col: string, val: unknown) {
					state.filters.push({ op: 'gt', col, val });
					return chain;
				},
				or(expr: string) {
					state.filters.push({ op: 'or', col: '', val: expr });
					return chain;
				},
				order(col: string, opts?: { ascending?: boolean }) {
					state.orders.push({ col, ascending: opts?.ascending ?? true });
					return chain;
				},
				limit(n: number) {
					state.limitCount = n;
					return chain;
				},
				maybeSingle() {
					return Promise.resolve(resolver(table, state));
				},
				single() {
					return Promise.resolve(resolver(table, state));
				},
				then(resolve: (value: QueryResult) => unknown) {
					return Promise.resolve(resolver(table, state)).then(resolve);
				}
			};
			return chain;
		}
	};
}

interface MockQueryState {
	table: string;
	op: 'select' | 'insert' | 'update' | 'delete';
	selectCols?: string;
	filters: Array<{ op: string; col: string; val: unknown }>;
	payload: unknown;
	orders: Array<{ col: string; ascending: boolean }>;
	limitCount: number | null;
}

const mockCreateClient = vi.fn();
vi.mock('@supabase/supabase-js', () => ({
	createClient: (...args: unknown[]) => mockCreateClient(...args)
}));

// Import route handlers after mocks are set up
import { GET as listGoals } from '../../routes/api/v1/goals/+server';
import { GET as getGoal, PATCH as patchGoal } from '../../routes/api/v1/goals/[goalId]/+server';
import { GET as syncGoal } from '../../routes/api/v1/goals/[goalId]/sync/+server';
import { POST as createMilestone } from '../../routes/api/v1/goals/[goalId]/milestones/+server';
import {
	PATCH as patchMilestone,
	DELETE as deleteMilestone
} from '../../routes/api/v1/milestones/[milestoneId]/+server';
import { POST as createModule } from '../../routes/api/v1/goals/[goalId]/modules/+server';
import {
	PATCH as patchModule,
	DELETE as deleteModule
} from '../../routes/api/v1/modules/[moduleId]/+server';
import { POST as createDod } from '../../routes/api/v1/goals/[goalId]/dod/+server';
import {
	PATCH as patchDod,
	DELETE as deleteDod
} from '../../routes/api/v1/dod/[dodId]/+server';
import { POST as createTask } from '../../routes/api/v1/goals/[goalId]/tasks/+server';
import {
	PATCH as patchTask,
	DELETE as deleteTask
} from '../../routes/api/v1/tasks/[taskId]/+server';

const VALID_TOKEN = 'tc_goal_abcdefghijklmnopqrstuvwxyz123456';

function authRequest(
	url: string,
	method = 'GET',
	body?: unknown,
	token: string | null = VALID_TOKEN
): Request {
	const headers: Record<string, string> = { 'Content-Type': 'application/json' };
	if (token !== null) {
		headers['Authorization'] = `Bearer ${token}`;
	}
	return new Request(url, {
		method,
		headers,
		body: body !== undefined ? JSON.stringify(body) : undefined
	});
}

describe('authenticateGoalToken', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('returns 401 when Authorization header is missing or malformed', async () => {
		const missing = await authenticateGoalToken(new Request('http://localhost/api/v1/goals'));
		expect(missing.ok).toBe(false);
		if (!missing.ok) expect(missing.response.status).toBe(401);

		const malformed = await authenticateGoalToken(
			new Request('http://localhost/api/v1/goals', {
				headers: { Authorization: 'Bearer bad_prefix_123' }
			})
		);
		expect(malformed.ok).toBe(false);
		if (!malformed.ok) expect(malformed.response.status).toBe(401);
	});

	it('returns 401 for revoked or expired tokens and updates last_used_at when stale', async () => {
		const tokenHash = await sha256Hex(VALID_TOKEN);
		let updatedLastUsed = false;

		const client = createMockSupabase((table, state) => {
			if (table === 'goal_api_tokens' && state.op === 'select') {
				expect(state.filters).toContainEqual({ op: 'eq', col: 'token_hash', val: tokenHash });
				return {
					data: {
						id: 7,
						user_id: 'user-1',
						goal_id: 1,
						project_key: 'demo-proj',
						scope: 'read_write',
						last_used_at: null,
						expires_at: null,
						revoked_at: null
					},
					error: null
				};
			}
			if (table === 'goal_api_tokens' && state.op === 'update') {
				updatedLastUsed = true;
				return { data: null, error: null };
			}
			return { data: null, error: null };
		});

		const res = await authenticateGoalToken(
			authRequest('http://localhost/api/v1/goals'),
			'read',
			client as never
		);
		expect(res.ok).toBe(true);
		expect(updatedLastUsed).toBe(true);

		const revokedClient = createMockSupabase(() => ({
			data: {
				id: 7,
				user_id: 'user-1',
				goal_id: 1,
				project_key: 'demo-proj',
				scope: 'read_write',
				last_used_at: new Date().toISOString(),
				expires_at: null,
				revoked_at: '2026-12-01T00:00:00Z'
			},
			error: null
		}));
		const revokedRes = await authenticateGoalToken(
			authRequest('http://localhost/api/v1/goals'),
			'read',
			revokedClient as never
		);
		expect(revokedRes.ok).toBe(false);
		if (!revokedRes.ok) expect(revokedRes.response.status).toBe(401);

		const expiredClient = createMockSupabase(() => ({
			data: {
				id: 7,
				user_id: 'user-1',
				goal_id: 1,
				project_key: 'demo-proj',
				scope: 'read_write',
				last_used_at: new Date().toISOString(),
				expires_at: '2020-01-01T00:00:00Z',
				revoked_at: null
			},
			error: null
		}));
		const expiredRes = await authenticateGoalToken(
			authRequest('http://localhost/api/v1/goals'),
			'read',
			expiredClient as never
		);
		expect(expiredRes.ok).toBe(false);
		if (!expiredRes.ok) expect(expiredRes.response.status).toBe(401);
	});
});

describe('Public API v1 endpoints', () => {
	let currentScope: 'read' | 'read_write' = 'read_write';
	let tokenGoalId = 1;

	beforeEach(() => {
		vi.clearAllMocks();
		currentScope = 'read_write';
		tokenGoalId = 1;
	});

	function setupClient(customResolver?: (table: string, state: MockQueryState) => QueryResult | undefined) {
		const client = createMockSupabase((table, state) => {
			if (table === 'goal_api_tokens' && state.op === 'select') {
				return {
					data: {
						id: 10,
						user_id: 'user-1',
						goal_id: tokenGoalId,
						project_key: 'proj-a',
						scope: currentScope,
						last_used_at: new Date().toISOString(),
						expires_at: null,
						revoked_at: null
					},
					error: null
				};
			}
			if (table === 'goal_api_tokens' && state.op === 'update') {
				return { data: null, error: null };
			}
			const custom = customResolver?.(table, state);
			if (custom) return custom;
			return { data: null, error: null };
		});
		mockCreateClient.mockReturnValue(client);
		return client;
	}

	it('enforces read vs read_write scope and cross-goal isolation', async () => {
		currentScope = 'read';
		setupClient((table) => {
			if (table === 'goal_summaries') {
				return {
					data: [{ id: 1, title: 'Proj A', project_key: 'proj-a', created_at: '2026-12-01', total_milestones: 1, passed_milestones: 0 }],
					error: null
				};
			}
			return undefined;
		});

		const listRes = await listGoals({
			request: authRequest('http://localhost/api/v1/goals'),
			url: new URL('http://localhost/api/v1/goals')
		} as never);
		expect(listRes.status).toBe(200);
		const listJson = await listRes.json();
		expect(listJson.has_more).toBe(false);
		expect(listJson.items).toHaveLength(1);

		const patchWithRead = await patchGoal({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1', 'PATCH', { title: 'Nope' })
		} as never);
		expect(patchWithRead.status).toBe(403);

		// Cross-goal isolation
		currentScope = 'read_write';
		const crossGoalGet = await getGoal({
			params: { goalId: '2' },
			request: authRequest('http://localhost/api/v1/goals/2'),
			url: new URL('http://localhost/api/v1/goals/2')
		} as never);
		expect(crossGoalGet.status).toBe(403);
	});

	it('returns nested goal detail excluding cut tasks by default', async () => {
		setupClient((table, state) => {
			if (table === 'goals') return { data: { id: 1, user_id: 'user-1', title: 'Proj A', project_key: 'proj-a' }, error: null };
			if (table === 'milestones') return { data: [{ id: 5, goal_id: 1, title: 'M1', sort_order: 0 }], error: null };
			if (table === 'definition_of_done_items') return { data: [{ id: 9, goal_id: 1, milestone_id: 5, criterion: 'Tests pass', is_done: false }], error: null };
			if (table === 'goal_modules') return { data: [{ id: 12, milestone_id: 5, title: 'Core', sort_order: 0 }], error: null };
			if (table === 'goal_tasks') {
				expect(state.filters).toContainEqual({ op: 'neq', col: 'status', val: 'cut' });
				return { data: [{ id: 100, module_id: 12, title: 'Fix bug', status: 'todo', source: 'api' }], error: null };
			}
			return undefined;
		});

		const res = await getGoal({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1'),
			url: new URL('http://localhost/api/v1/goals/1')
		} as never);

		expect(res.status).toBe(200);
		const json = await res.json();
		expect(json.milestones[0].modules[0].tasks[0].id).toBe(100);
		expect(json.dod_items).toHaveLength(1);
	});

	it('handles PATCH /goals/[goalId] duplicate project_key as 409', async () => {
		setupClient((table) => {
			if (table === 'goals') {
				return { data: null, error: { message: 'duplicate key value', code: '23505' } };
			}
			return undefined;
		});

		const res = await patchGoal({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1', 'PATCH', { project_key: 'taken-slug' })
		} as never);
		expect(res.status).toBe(409);
	});

	it('supports Milestone, Module, and DoD CRUD with agent completion tracking', async () => {
		setupClient((table, state) => {
			if (table === 'goals') return { data: { id: 1 }, error: null };
			if (table === 'milestones') {
				if (state.op === 'select' && state.selectCols === 'sort_order') return { data: { sort_order: 1 }, error: null };
				if (state.op === 'select') return { data: { id: 5, goal_id: 1 }, error: null };
				if (state.op === 'insert') return { data: { id: 6, goal_id: 1, title: 'M2', sort_order: 2 }, error: null };
				if (state.op === 'update') {
					const payload = state.payload as Record<string, unknown>;
					expect(payload.passed_at).toEqual(expect.any(String));
					return { data: { id: 5, goal_id: 1, status: 'passed', passed_at: payload.passed_at }, error: null };
				}
				if (state.op === 'delete') return { data: null, error: null };
			}
			if (table === 'goal_modules') {
				if (state.op === 'select' && state.selectCols === 'sort_order') return { data: null, error: null };
				if (state.op === 'select') return { data: { id: 12, milestones: { goal_id: 1 } }, error: null };
				if (state.op === 'insert') return { data: { id: 13, milestone_id: 5, title: 'API', sort_order: 0 }, error: null };
				if (state.op === 'update') return { data: { id: 12, title: 'Updated Mod' }, error: null };
				if (state.op === 'delete') return { data: null, error: null };
			}
			if (table === 'definition_of_done_items') {
				if (state.op === 'select' && state.selectCols === 'sort_order') return { data: { sort_order: 0 }, error: null };
				if (state.op === 'select') return { data: { id: 9, goal_id: 1 }, error: null };
				if (state.op === 'insert') return { data: { id: 10, goal_id: 1, criterion: 'Lint passes', is_done: false }, error: null };
				if (state.op === 'update') {
					const payload = state.payload as Record<string, unknown>;
					expect(payload.is_done).toBe(true);
					expect(payload.completed_by).toBe('agent');
					expect(payload.completed_at).toEqual(expect.any(String));
					return { data: { id: 9, is_done: true, completed_by: 'agent', completed_at: payload.completed_at }, error: null };
				}
				if (state.op === 'delete') return { data: null, error: null };
			}
			return undefined;
		});

		const msCreate = await createMilestone({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1/milestones', 'POST', { title: 'M2' })
		} as never);
		expect(msCreate.status).toBe(201);

		const msPatch = await patchMilestone({
			params: { milestoneId: '5' },
			request: authRequest('http://localhost/api/v1/milestones/5', 'PATCH', { status: 'passed' })
		} as never);
		expect(msPatch.status).toBe(200);

		const msDel = await deleteMilestone({
			params: { milestoneId: '5' },
			request: authRequest('http://localhost/api/v1/milestones/5', 'DELETE')
		} as never);
		expect(msDel.status).toBe(200);

		const modCreate = await createModule({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1/modules', 'POST', {
				milestone_id: 5,
				title: 'API'
			})
		} as never);
		expect(modCreate.status).toBe(201);

		const modPatch = await patchModule({
			params: { moduleId: '12' },
			request: authRequest('http://localhost/api/v1/modules/12', 'PATCH', { title: 'Updated Mod' })
		} as never);
		expect(modPatch.status).toBe(200);

		const modDel = await deleteModule({
			params: { moduleId: '12' },
			request: authRequest('http://localhost/api/v1/modules/12', 'DELETE')
		} as never);
		expect(modDel.status).toBe(200);

		const dodCreate = await createDod({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1/dod', 'POST', {
				criterion: 'Lint passes'
			})
		} as never);
		expect(dodCreate.status).toBe(201);

		const dodPatch = await patchDod({
			params: { dodId: '9' },
			request: authRequest('http://localhost/api/v1/dod/9', 'PATCH', { is_done: true })
		} as never);
		expect(dodPatch.status).toBe(200);

		const dodDel = await deleteDod({
			params: { dodId: '9' },
			request: authRequest('http://localhost/api/v1/dod/9', 'DELETE')
		} as never);
		expect(dodDel.status).toBe(200);
	});

	it('creates tasks with source=api, rejects invalid estimated_minutes and cross-goal module_id, updates completion, and soft-cuts on DELETE', async () => {
		const captured: { payload: Record<string, unknown> | null } = { payload: null };

		setupClient((table, state) => {
			if (table === 'goal_modules') {
				const modIdFilter = state.filters.find((f) => f.col === 'id')?.val;
				return {
					data: {
						id: modIdFilter,
						milestones: { goal_id: modIdFilter === 999 ? 2 : 1 }
					},
					error: null
				};
			}
			if (table === 'goal_tasks') {
				if (state.op === 'select' && state.selectCols === 'sort_order') {
					return { data: { sort_order: 2 }, error: null };
				}
				if (state.op === 'select') {
					return {
						data: { id: 100, goal_modules: { id: 12, milestones: { goal_id: 1 } } },
						error: null
					};
				}
				if (state.op === 'insert') {
					captured.payload = state.payload as Record<string, unknown>;
					return { data: { id: 101, ...captured.payload }, error: null };
				}
				if (state.op === 'update') {
					captured.payload = state.payload as Record<string, unknown>;
					return { data: { id: 100, ...captured.payload }, error: null };
				}
			}
			return undefined;
		});

		// Invalid estimated_minutes
		const badEst = await createTask({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1/tasks', 'POST', {
				module_id: 12,
				title: 'Bad est',
				estimated_minutes: 5
			})
		} as never);
		expect(badEst.status).toBe(400);

		// Cross-goal module_id
		const crossMod = await createTask({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1/tasks', 'POST', {
				module_id: 999,
				title: 'Cross goal'
			})
		} as never);
		expect(crossMod.status).toBe(403);

		// Valid create
		const created = await createTask({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1/tasks', 'POST', {
				module_id: 12,
				title: 'Fix validation',
				description: 'Negative qty allowed'
			})
		} as never);
		expect(created.status).toBe(201);
		expect(captured.payload?.source).toBe('api');
		expect(captured.payload?.description).toBe('Negative qty allowed');

		// Mark done
		const doneRes = await patchTask({
			params: { taskId: '100' },
			request: authRequest('http://localhost/api/v1/tasks/100', 'PATCH', {
				status: 'done',
				actual_minutes: 45,
				resolution_note: 'Added guard',
				external_ref: 'commit:abc123'
			})
		} as never);
		expect(doneRes.status).toBe(200);
		expect(captured.payload?.completed_at).toEqual(expect.any(String));
		expect(captured.payload?.resolution_note).toBe('Added guard');

		// Reopen clears completed_at
		const reopenRes = await patchTask({
			params: { taskId: '100' },
			request: authRequest('http://localhost/api/v1/tasks/100', 'PATCH', {
				status: 'in_progress'
			})
		} as never);
		expect(reopenRes.status).toBe(200);
		expect(captured.payload?.completed_at).toBeNull();

		// Soft-cut on DELETE
		const delRes = await deleteTask({
			params: { taskId: '100' },
			request: authRequest('http://localhost/api/v1/tasks/100', 'DELETE')
		} as never);
		expect(delRes.status).toBe(200);
		expect(captured.payload).toEqual({ status: 'cut', completed_at: null });
	});

	it('GET /goals/[goalId]/sync returns only delta changes since timestamp and rejects invalid since', async () => {
		setupClient((table, state) => {
			if (table === 'goals') {
				return {
					data: {
						id: 1,
						user_id: 'user-1',
						title: 'Proj A',
						updated_at: '2026-12-10T00:00:00.000Z'
					},
					error: null
				};
			}
			if (table === 'milestones') {
				return {
					data: [
						{ id: 5, goal_id: 1, title: 'M1', updated_at: '2026-12-10T00:00:00.000Z' }
					],
					error: null
				};
			}
			if (table === 'definition_of_done_items') {
				return {
					data: [
						{ id: 9, goal_id: 1, criterion: 'Done', updated_at: '2026-12-10T00:00:00.000Z' }
					],
					error: null
				};
			}
			if (table === 'goal_modules') {
				return {
					data: [
						{ id: 12, milestone_id: 5, title: 'Mod 1', updated_at: '2026-12-10T00:00:00.000Z' },
						{ id: 13, milestone_id: 5, title: 'Mod 2', updated_at: '2026-12-10T00:00:00.000Z' }
					],
					error: null
				};
			}
			if (table === 'goal_tasks') {
				if (state.selectCols === 'module_id') {
					return { data: [{ module_id: 12 }], error: null };
				}
				return {
					data: [
						{
							id: 100,
							module_id: 12,
							title: 'Updated task',
							status: 'done',
							updated_at: '2026-12-11T10:00:00.000Z'
						}
					],
					error: null
				};
			}
			return undefined;
		});

		const badSince = await syncGoal({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1/sync?since=not-a-date'),
			url: new URL('http://localhost/api/v1/goals/1/sync?since=not-a-date')
		} as never);
		expect(badSince.status).toBe(400);

		const deltaRes = await syncGoal({
			params: { goalId: '1' },
			request: authRequest('http://localhost/api/v1/goals/1/sync?since=2026-12-11T00:00:00Z'),
			url: new URL('http://localhost/api/v1/goals/1/sync?since=2026-12-11T00:00:00Z')
		} as never);
		expect(deltaRes.status).toBe(200);
		const json = await deltaRes.json();
		expect(json.goal).toBeNull();
		expect(json.dod_items).toBeNull();
		expect(json.milestones).toEqual([]);
		expect(json.modules).toHaveLength(1);
		expect(json.modules[0].id).toBe(12);
		expect(json.modules[0].tasks).toHaveLength(1);
	});
});
