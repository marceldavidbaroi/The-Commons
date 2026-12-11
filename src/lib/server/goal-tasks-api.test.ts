import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import {
	decodeGoalTasksCursor,
	encodeGoalTasksCursor,
	InvalidTaskCursorError,
	sanitizeSearchQuery
} from '$lib/services/goal-tasks-query';
import { handleListGoalTasksRequest } from './goal-tasks-api';

vi.mock('$env/static/public', () => ({
	PUBLIC_SUPABASE_URL: 'https://example.supabase.co'
}));

vi.mock('$env/dynamic/private', () => ({
	env: {
		SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key'
	}
}));

interface FilterCall {
	op: string;
	col: string;
	val: unknown;
}

interface OrderCall {
	col: string;
	ascending: boolean;
	nullsFirst?: boolean;
}

interface MockState {
	table: string;
	selectCols?: string;
	filters: FilterCall[];
	orders: OrderCall[];
	limitCount: number | null;
}

function createMockSupabase(
	resolver: (state: MockState) => { data: unknown; error: { message: string } | null }
) {
	return {
		from(table: string) {
			const state: MockState = {
				table,
				filters: [],
				orders: [],
				limitCount: null
			};
			const chain = {
				select(cols?: string) {
					state.selectCols = cols;
					return chain;
				},
				in(col: string, val: unknown[]) {
					state.filters.push({ op: 'in', col, val });
					return chain;
				},
				eq(col: string, val: unknown) {
					state.filters.push({ op: 'eq', col, val });
					return chain;
				},
				gt(col: string, val: unknown) {
					state.filters.push({ op: 'gt', col, val });
					return chain;
				},
				gte(col: string, val: unknown) {
					state.filters.push({ op: 'gte', col, val });
					return chain;
				},
				lte(col: string, val: unknown) {
					state.filters.push({ op: 'lte', col, val });
					return chain;
				},
				is(col: string, val: unknown) {
					state.filters.push({ op: 'is', col, val });
					return chain;
				},
				or(expr: string) {
					state.filters.push({ op: 'or', col: '', val: expr });
					return chain;
				},
				order(col: string, opts?: { ascending?: boolean; nullsFirst?: boolean }) {
					state.orders.push({
						col,
						ascending: opts?.ascending ?? true,
						nullsFirst: opts?.nullsFirst
					});
					return chain;
				},
				limit(n: number) {
					state.limitCount = n;
					return chain;
				},
				then(resolve: (res: unknown) => unknown) {
					return Promise.resolve(resolver(state)).then(resolve);
				}
			};
			return chain;
		}
	} as unknown as SupabaseClient<Database>;
}

const AUTH_GOAL_1 = {
	tokenId: 1,
	userId: 'user-1',
	goalId: 1,
	projectKey: 'the-commons',
	scope: 'read' as const
};

function makeRow(id: number, overrides: Record<string, unknown> = {}) {
	return {
		id,
		module_id: 7,
		module_title: 'Public API',
		module_status: 'in_progress',
		milestone_id: 3,
		milestone_title: 'M2: Integrations',
		milestone_status: 'in_progress',
		goal_id: 1,
		goal_title: 'The Commons v2',
		goal_project_key: 'the-commons',
		goal_status: 'active',
		title: `Task ${id}`,
		description: `Desc ${id}`,
		acceptance_note: null,
		resolution_note: null,
		external_ref: null,
		source: 'web',
		tag: 'feature',
		estimated_minutes: 60,
		actual_minutes: null,
		status: 'todo',
		due_date: null,
		completed_at: null,
		sort_order: id,
		created_at: `2026-12-11T10:0${id}:00Z`,
		updated_at: `2026-12-11T10:0${id}:00Z`,
		...overrides
	};
}

describe('goal-tasks-query & goal-tasks-api', () => {
	it('sanitizes PostgREST special characters from search queries', () => {
		expect(sanitizeSearchQuery('  hello, (world)* \\test  ')).toBe('hello world test');
	});

	it('encodes and decodes cursors and rejects mismatched sort or malformed payloads', () => {
		const encoded = encodeGoalTasksCursor({
			sort: 'newest',
			value: '2026-12-11T12:00:00Z',
			id: 42
		});
		expect(decodeGoalTasksCursor(encoded, 'newest')).toEqual({
			sort: 'newest',
			value: '2026-12-11T12:00:00Z',
			id: 42
		});
		expect(() => decodeGoalTasksCursor(encoded, 'updated')).toThrow(InvalidTaskCursorError);
		expect(() => decodeGoalTasksCursor('not-valid-base64!!!', 'newest')).toThrow(
			InvalidTaskCursorError
		);

		const nullDueCursor = encodeGoalTasksCursor({ sort: 'due_date', value: null, id: 10 });
		expect(decodeGoalTasksCursor(nullDueCursor, 'due_date')).toEqual({
			sort: 'due_date',
			value: null,
			id: 10
		});
	});

	it('enforces single-goal token scope on /api/v1/tasks and fixedGoalId', async () => {
		const supabase = createMockSupabase(() => ({ data: [], error: null }));

		const resForbidden = await handleListGoalTasksRequest({
			url: new URL('https://example.com/api/v1/tasks?goal_id=2'),
			auth: AUTH_GOAL_1,
			supabase
		});
		expect(resForbidden.status).toBe(403);
		expect((await resForbidden.json()).error.code).toBe('forbidden');

		const resFixedForbidden = await handleListGoalTasksRequest({
			url: new URL('https://example.com/api/v1/goals/2/tasks'),
			auth: AUTH_GOAL_1,
			supabase,
			fixedGoalId: 2
		});
		expect(resFixedForbidden.status).toBe(403);
	});

	it('validates query parameters and returns structured 400 error codes', async () => {
		const supabase = createMockSupabase(() => ({ data: [], error: null }));

		const cases: Array<[string, string]> = [
			['limit=0', 'invalid_limit'],
			['limit=51', 'invalid_limit'],
			['limit=abc', 'invalid_limit'],
			['sort=priority', 'invalid_sort'],
			['goal_id=1,abc', 'invalid_goal_id'],
			['milestone_id=-1', 'invalid_milestone_id'],
			['module_id=0', 'invalid_module_id'],
			['status=todo,invalid', 'invalid_status'],
			['tag=unknown', 'invalid_tag'],
			['source=cli', 'invalid_source'],
			['due_before=2026/12/11', 'invalid_date'],
			['due_after=not-a-date', 'invalid_date'],
			['cursor=bad_cursor', 'invalid_cursor']
		];

		for (const [qs, expectedCode] of cases) {
			const res = await handleListGoalTasksRequest({
				url: new URL(`https://example.com/api/v1/tasks?${qs}`),
				auth: AUTH_GOAL_1,
				supabase
			});
			expect(res.status).toBe(400);
			const json = await res.json();
			expect(json.error.code).toBe(expectedCode);
		}
	});

	it('paginates with limit + 1, returns nested context, and applies all combinable filters', async () => {
		let captured: MockState | null = null;
		const rows = [makeRow(3), makeRow(2), makeRow(1)];
		const supabase = createMockSupabase((state) => {
			captured = state;
			return { data: rows, error: null };
		});

		const res = await handleListGoalTasksRequest({
			url: new URL(
				'https://example.com/api/v1/tasks?limit=2&sort=newest&milestone_id=3,4&module_id=7&status=todo,in_progress&tag=feature,bug&source=web&due_after=2026-12-01&due_before=2026-12-31&q=auth(test)'
			),
			auth: AUTH_GOAL_1,
			supabase
		});

		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.items).toHaveLength(2);
		expect(body.has_more).toBe(true);
		expect(typeof body.next_cursor).toBe('string');
		expect(body.items[0].goal).toEqual({
			id: 1,
			title: 'The Commons v2',
			project_key: 'the-commons',
			status: 'active'
		});
		expect(body.items[0].milestone).toEqual({
			id: 3,
			title: 'M2: Integrations',
			status: 'in_progress'
		});
		expect(body.items[0].module).toEqual({
			id: 7,
			title: 'Public API',
			status: 'in_progress'
		});

		expect(captured!.table).toBe('goal_tasks_with_context');
		expect(captured!.limitCount).toBe(3);
		expect(captured!.filters).toContainEqual({ op: 'in', col: 'goal_id', val: [1] });
		expect(captured!.filters).toContainEqual({ op: 'in', col: 'milestone_id', val: [3, 4] });
		expect(captured!.filters).toContainEqual({ op: 'in', col: 'module_id', val: [7] });
		expect(captured!.filters).toContainEqual({
			op: 'in',
			col: 'status',
			val: ['todo', 'in_progress']
		});
		expect(captured!.filters).toContainEqual({ op: 'in', col: 'tag', val: ['feature', 'bug'] });
		expect(captured!.filters).toContainEqual({ op: 'eq', col: 'source', val: 'web' });
		expect(captured!.filters).toContainEqual({ op: 'lte', col: 'due_date', val: '2026-12-31' });
		expect(captured!.filters).toContainEqual({ op: 'gte', col: 'due_date', val: '2026-12-01' });
		expect(captured!.filters).toContainEqual({
			op: 'or',
			col: '',
			val: 'title.ilike.%authtest%,description.ilike.%authtest%,external_ref.ilike.%authtest%'
		});

		// Verify next_cursor works for page 2
		const res2 = await handleListGoalTasksRequest({
			url: new URL(`https://example.com/api/v1/tasks?limit=2&sort=newest&cursor=${body.next_cursor}`),
			auth: AUTH_GOAL_1,
			supabase
		});
		expect(res2.status).toBe(200);
		expect(captured!.filters).toContainEqual({
			op: 'or',
			col: '',
			val: 'created_at.lt.2026-12-11T10:02:00Z,and(created_at.eq.2026-12-11T10:02:00Z,id.lt.2)'
		});
	});

	it('handles due_date asc nulls last cursor pagination for both dated and null due_date tasks', async () => {
		let captured: MockState | null = null;
		const supabase = createMockSupabase((state) => {
			captured = state;
			return { data: [], error: null };
		});

		const datedCursor = encodeGoalTasksCursor({
			sort: 'due_date',
			value: '2026-12-15',
			id: 5
		});
		await handleListGoalTasksRequest({
			url: new URL(`https://example.com/api/v1/tasks?sort=due_date&cursor=${datedCursor}`),
			auth: AUTH_GOAL_1,
			supabase
		});
		expect(captured!.filters).toContainEqual({
			op: 'or',
			col: '',
			val: 'due_date.gt.2026-12-15,and(due_date.eq.2026-12-15,id.gt.5),due_date.is.null'
		});

		const nullCursor = encodeGoalTasksCursor({ sort: 'due_date', value: null, id: 9 });
		await handleListGoalTasksRequest({
			url: new URL(`https://example.com/api/v1/tasks?sort=due_date&cursor=${nullCursor}`),
			auth: AUTH_GOAL_1,
			supabase
		});
		expect(captured!.filters).toContainEqual({ op: 'is', col: 'due_date', val: null });
		expect(captured!.filters).toContainEqual({ op: 'gt', col: 'id', val: 9 });
	});
});
