import { describe, it, expect, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import { getPantryStatus, getPantryUpdatedAge } from '$lib/types/pantry';
import {
	PANTRY_ITEM_COLS,
	PANTRY_PAGE_SIZE,
	createPantryItem,
	deletePantryItem,
	fetchPantryItemsPage,
	fetchPantrySummary,
	updatePantryItem
} from './pantry-service';

function createQueryChain(result: { data: unknown; error: unknown }) {
	const chain: Record<string, unknown> = {};
	const methods = ['select', 'insert', 'update', 'delete', 'eq', 'ilike', 'or', 'order', 'limit', 'single'];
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

describe('getPantryStatus', () => {
	it('evaluates out -> stocked -> low in order, including baseline = 0', () => {
		expect(getPantryStatus(0, 0)).toBe('out');
		expect(getPantryStatus(0, 5)).toBe('out');
		expect(getPantryStatus(1, 0)).toBe('stocked');
		expect(getPantryStatus(5, 5)).toBe('stocked');
		expect(getPantryStatus(6, 5)).toBe('stocked');
		expect(getPantryStatus(2, 5)).toBe('low');
	});
});

describe('getPantryUpdatedAge', () => {
	it('categorizes <30d as fresh, 30-90d as aging, >90d as stale', () => {
		const now = new Date('2026-12-27T00:00:00Z').getTime();
		expect(getPantryUpdatedAge('2026-12-10T00:00:00Z', now)).toBe('fresh');
		expect(getPantryUpdatedAge('2026-11-10T00:00:00Z', now)).toBe('aging');
		expect(getPantryUpdatedAge('2026-09-01T00:00:00Z', now)).toBe('stale');
	});
});

describe('pantry-service', () => {
	it('fetchPantryItemsPage uses explicit columns, cursor limit(20 + 1), and returns nextCursor', async () => {
		const rows = Array.from({ length: PANTRY_PAGE_SIZE + 1 }, (_, i) => ({
			id: `00000000-0000-0000-0000-${String(100 - i).padStart(12, '0')}`,
			description: `Item ${i}`,
			quantity: '2.00',
			unit: 'kg',
			baseline: '1.00',
			expiry_date: null,
			created_at: '2026-12-27T00:00:00Z',
			updated_at: '2026-12-27T00:00:00Z'
		}));

		const chain = createQueryChain({ data: rows, error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		const res = await fetchPantryItemsPage({}, undefined, mockClient);
		expect(chain.select).toHaveBeenCalledWith(PANTRY_ITEM_COLS);
		expect(chain.limit).toHaveBeenCalledWith(PANTRY_PAGE_SIZE + 1);
		expect(res.items).toHaveLength(PANTRY_PAGE_SIZE);
		expect(res.hasMore).toBe(true);
		expect(res.items[0].quantity).toBe(2);
		expect(res.items[0].baseline).toBe(1);
		expect(res.nextCursor).toEqual({
			created_at: '2026-12-27T00:00:00Z',
			id: res.items[PANTRY_PAGE_SIZE - 1].id
		});
	});

	it('fetchPantryItemsPage applies statusTab, search, and cursor filters', async () => {
		const chain = createQueryChain({ data: [], error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		await fetchPantryItemsPage(
			{ statusTab: 'low', search: 'rice', type: 'food' },
			{ created_at: '2026-12-26T00:00:00Z', id: 'abc' },
			mockClient
		);

		expect(chain.eq).toHaveBeenCalledWith('status', 'low');
		expect(chain.eq).toHaveBeenCalledWith('type', 'food');
		expect(chain.ilike).toHaveBeenCalledWith('description', '%rice%');
		expect(chain.or).toHaveBeenCalledWith(
			'created_at.lt.2026-12-26T00:00:00Z,and(created_at.eq.2026-12-26T00:00:00Z,id.lt.abc)'
		);
	});

	it('fetchPantrySummary calls get_pantry_summary RPC and normalizes counts', async () => {
		const chain = createQueryChain({
			data: { total_count: '10', stocked_count: '6', low_count: '3', out_count: '1' },
			error: null
		});
		const mockClient = { rpc: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		const summary = await fetchPantrySummary(mockClient);
		expect(mockClient.rpc).toHaveBeenCalledWith('get_pantry_summary');
		expect(summary).toEqual({
			total_count: 10,
			stocked_count: 6,
			low_count: 3,
			out_count: 1
		});
	});

	it('createPantryItem, updatePantryItem, and deletePantryItem return normalized data', async () => {
		const row = {
			id: 'item-1',
			description: 'Basmati Rice',
			quantity: '5',
			unit: 'kg',
			baseline: '2',
			expiry_date: '2027-06-01',
			created_at: '2026-12-27T00:00:00Z',
			updated_at: '2026-12-27T00:00:00Z'
		};

		const chain = createQueryChain({ data: row, error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		const created = await createPantryItem(
			{ description: 'Basmati Rice', quantity: 5, unit: 'kg', baseline: 2, expiry_date: '2027-06-01' },
			mockClient
		);
		expect(chain.insert).toHaveBeenCalled();
		expect(chain.select).toHaveBeenCalledWith(PANTRY_ITEM_COLS);
		expect(created.quantity).toBe(5);

		const updated = await updatePantryItem('item-1', { quantity: 1 }, mockClient);
		expect(chain.update).toHaveBeenCalledWith({ quantity: 1 });
		expect(chain.eq).toHaveBeenCalledWith('id', 'item-1');
		expect(updated.id).toBe('item-1');

		await deletePantryItem('item-1', mockClient);
		expect(chain.delete).toHaveBeenCalled();
	});
});
