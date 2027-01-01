import { describe, it, expect, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import {
	CATECHISM_PAGE_SIZE,
	CATECHISM_PROGRESS_COLS,
	fetchAllProgress,
	fetchProgressPage,
	upsertProgress,
	type CatechismProgressRow
} from './catechism-service';

function createQueryChain(result: { data: unknown; error: unknown }) {
	const chain: Record<string, unknown> = {};
	const methods = ['select', 'upsert', 'order', 'limit', 'or', 'single'];
	for (const m of methods) {
		chain[m] = vi.fn(() => {
			if (m === 'single') {
				return Promise.resolve(result);
			}
			return chain;
		});
	}
	chain.then = (resolve: (val: unknown) => void) => resolve(result);
	return chain;
}

function makeRow(index: number, overrides: Partial<CatechismProgressRow> = {}): CatechismProgressRow {
	return {
		id: `00000000-0000-0000-0000-${String(1000 - index).padStart(12, '0')}`,
		lesson_slug: `lesson-${index}`,
		status: 'in_progress',
		is_bookmarked: false,
		personal_note: null,
		completed_at: null,
		updated_at: `2027-01-01T12:${String(59 - (index % 60)).padStart(2, '0')}:00Z`,
		...overrides
	};
}

describe('catechism-service', () => {
	it('fetchProgressPage selects explicit columns, limits to 20, and returns keyset cursor', async () => {
		const rows = Array.from({ length: CATECHISM_PAGE_SIZE }, (_, i) => makeRow(i));
		const chain = createQueryChain({ data: rows, error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		const page = await fetchProgressPage(undefined, mockClient);

		expect(mockClient.from).toHaveBeenCalledWith('catechism_progress');
		expect(chain.select).toHaveBeenCalledWith(CATECHISM_PROGRESS_COLS);
		expect(chain.order).toHaveBeenCalledWith('updated_at', { ascending: false });
		expect(chain.order).toHaveBeenCalledWith('id', { ascending: false });
		expect(chain.limit).toHaveBeenCalledWith(20);
		expect(chain.or).not.toHaveBeenCalled();
		expect(page.items).toHaveLength(20);
		expect(page.hasMore).toBe(true);
		expect(page.nextCursor).toEqual({
			updated_at: rows[19].updated_at,
			id: rows[19].id
		});
	});

	it('fetchProgressPage applies composite keyset cursor filter', async () => {
		const chain = createQueryChain({ data: [], error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		await fetchProgressPage(
			{ updated_at: '2027-01-01T10:00:00Z', id: 'row-20' },
			mockClient
		);

		expect(chain.or).toHaveBeenCalledWith(
			'updated_at.lt.2027-01-01T10:00:00Z,and(updated_at.eq.2027-01-01T10:00:00Z,id.lt.row-20)'
		);
	});

	it('fetchAllProgress loops batches of 20 so all 27 rows load without truncation', async () => {
		const firstBatch = Array.from({ length: 20 }, (_, i) => makeRow(i));
		const secondBatch = Array.from({ length: 7 }, (_, i) => makeRow(20 + i));
		const chains = [
			createQueryChain({ data: firstBatch, error: null }),
			createQueryChain({ data: secondBatch, error: null })
		];
		let call = 0;
		const mockClient = {
			from: vi.fn(() => chains[call++])
		} as unknown as SupabaseClient<Database>;

		const all = await fetchAllProgress(mockClient);

		expect(call).toBe(2);
		expect(all).toHaveLength(27);
		expect(all[0].lesson_slug).toBe('lesson-0');
		expect(all[26].lesson_slug).toBe('lesson-26');
		expect(chains[1].or).toHaveBeenCalledWith(
			`updated_at.lt.${firstBatch[19].updated_at},and(updated_at.eq.${firstBatch[19].updated_at},id.lt.${firstBatch[19].id})`
		);
	});

	it('upsertProgress merges patch with existing row and uses explicit select columns', async () => {
		const existing = makeRow(1, {
			lesson_slug: 'what-is-prayer',
			status: 'completed',
			is_bookmarked: true,
			personal_note: 'My note',
			completed_at: '2027-01-01T09:00:00Z'
		});
		const returned = { ...existing, is_bookmarked: false };
		const chain = createQueryChain({ data: returned, error: null });
		const mockClient = {
			auth: {
				getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'user-123' } }, error: null })
			},
			from: vi.fn(() => chain)
		} as unknown as SupabaseClient<Database>;

		const res = await upsertProgress(
			'what-is-prayer',
			{ is_bookmarked: false },
			existing,
			mockClient
		);

		expect(chain.upsert).toHaveBeenCalledWith(
			{
				user_id: 'user-123',
				lesson_slug: 'what-is-prayer',
				status: 'completed',
				is_bookmarked: false,
				personal_note: 'My note',
				completed_at: '2027-01-01T09:00:00Z'
			},
			{ onConflict: 'user_id,lesson_slug' }
		);
		expect(chain.select).toHaveBeenCalledWith(CATECHISM_PROGRESS_COLS);
		expect(res.is_bookmarked).toBe(false);
		expect(res.personal_note).toBe('My note');
		expect(res.status).toBe('completed');
	});

	it('upsertProgress defaults bookmark on unread lesson to not_started', async () => {
		const returned = makeRow(1, {
			lesson_slug: 'why-we-search-for-god',
			status: 'not_started',
			is_bookmarked: true
		});
		const chain = createQueryChain({ data: returned, error: null });
		const mockClient = {
			auth: {
				getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'user-123' } }, error: null })
			},
			from: vi.fn(() => chain)
		} as unknown as SupabaseClient<Database>;

		const res = await upsertProgress(
			'why-we-search-for-god',
			{ is_bookmarked: true },
			null,
			mockClient
		);

		expect(chain.upsert).toHaveBeenCalledWith(
			{
				user_id: 'user-123',
				lesson_slug: 'why-we-search-for-god',
				status: 'not_started',
				is_bookmarked: true,
				personal_note: null,
				completed_at: null
			},
			{ onConflict: 'user_id,lesson_slug' }
		);
		expect(res.status).toBe('not_started');
		expect(res.is_bookmarked).toBe(true);
	});
});
