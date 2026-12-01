import { describe, it, expect, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import {
	ASSETS_PAGE_SIZE,
	ASSET_COLS,
	createAsset,
	createAssetRepair,
	deleteAsset,
	deleteAssetRepair,
	fetchAssetRepairs,
	fetchAssetSummary,
	fetchAssetsPage,
	updateAsset
} from './assets-service';

function createQueryChain(result: { data: unknown; error: unknown }) {
	const chain: Record<string, unknown> = {};
	const methods = ['select', 'insert', 'update', 'delete', 'eq', 'neq', 'or', 'order', 'limit', 'single'];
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

describe('assets-service', () => {
	it('fetchAssetsPage uses explicit columns, keyset limit(20 + 1), and returns nextCursor', async () => {
		const rows = Array.from({ length: ASSETS_PAGE_SIZE + 1 }, (_, i) => ({
			id: `00000000-0000-0000-0000-${String(100 - i).padStart(12, '0')}`,
			name: `Asset ${i}`,
			category: 'electronics',
			purchase_date: '2026-11-20',
			purchase_price: '1000.00',
			repair_cost: '0.00',
			warranty_months: 12,
			target_days: 1095,
			status: 'active',
			retired_date: null,
			resale_amount: '0.00',
			notes: null,
			created_at: '2026-11-20T00:00:00Z',
			updated_at: '2026-11-20T00:00:00Z'
		}));

		const chain = createQueryChain({ data: rows, error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		const res = await fetchAssetsPage({}, undefined, mockClient);
		expect(chain.select).toHaveBeenCalledWith(ASSET_COLS);
		expect(chain.limit).toHaveBeenCalledWith(ASSETS_PAGE_SIZE + 1);
		expect(res.items).toHaveLength(ASSETS_PAGE_SIZE);
		expect(res.hasMore).toBe(true);
		expect(res.items[0].purchase_price).toBe(1000);
		expect(res.nextCursor).toEqual({
			purchase_date: rows[ASSETS_PAGE_SIZE - 1].purchase_date,
			id: rows[ASSETS_PAGE_SIZE - 1].id
		});
	});

	it('fetchAssetsPage applies statusTab, category, search, and cursor filters', async () => {
		const chain = createQueryChain({ data: [], error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		await fetchAssetsPage(
			{ statusTab: 'retired', category: 'gear', search: 'camera' },
			{ purchase_date: '2026-10-01', id: 'abc' },
			mockClient
		);

		expect(chain.neq).toHaveBeenCalledWith('status', 'active');
		expect(chain.eq).toHaveBeenCalledWith('category', 'gear');
		expect(chain.or).toHaveBeenCalledWith('name.ilike.%camera%,category.ilike.%camera%');
		expect(chain.or).toHaveBeenCalledWith(
			'purchase_date.lt.2026-10-01,and(purchase_date.eq.2026-10-01,id.lt.abc)'
		);
	});

	it('fetchAssetSummary calls get_asset_summary RPC and normalizes numeric fields', async () => {
		const chain = createQueryChain({
			data: {
				total_count: '5',
				active_count: '3',
				total_purchase: '50000.00',
				total_repair: '2500.00',
				total_resale: '10000.00'
			},
			error: null
		});
		const mockClient = { rpc: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		const summary = await fetchAssetSummary(mockClient);
		expect(mockClient.rpc).toHaveBeenCalledWith('get_asset_summary');
		expect(summary).toEqual({
			total_count: 5,
			active_count: 3,
			total_purchase: 50000,
			total_repair: 2500,
			total_resale: 10000
		});
	});

	it('createAsset, updateAsset, and deleteAsset execute expected Supabase operations', async () => {
		const assetRow = {
			id: 'a1',
			name: 'Laptop',
			category: 'electronics',
			purchase_date: '2026-11-01',
			purchase_price: 120000,
			repair_cost: 0,
			warranty_months: 24,
			target_days: 1095,
			status: 'active',
			retired_date: null,
			resale_amount: 0,
			notes: null,
			created_at: '2026-11-01T00:00:00Z',
			updated_at: '2026-11-01T00:00:00Z'
		};

		const chain = createQueryChain({ data: assetRow, error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		const created = await createAsset(
			{
				name: 'Laptop',
				category: 'electronics',
				purchase_date: '2026-11-01',
				purchase_price: 120000,
				warranty_months: 24,
				target_days: 1095
			},
			mockClient
		);
		expect(created.id).toBe('a1');

		const updated = await updateAsset('a1', { status: 'sold', resale_amount: 70000 }, mockClient);
		expect(updated.id).toBe('a1');

		await deleteAsset('a1', mockClient);
		expect(chain.delete).toHaveBeenCalled();
		expect(chain.eq).toHaveBeenCalledWith('id', 'a1');
	});

	it('fetchAssetRepairs, createAssetRepair, and deleteAssetRepair work as expected', async () => {
		const repairRow = {
			id: 'r1',
			asset_id: 'a1',
			repair_date: '2026-11-15',
			cost: '1500.00',
			description: 'Battery',
			created_at: '2026-11-15T00:00:00Z'
		};

		const listChain = createQueryChain({ data: [repairRow], error: null });
		const listClient = { from: vi.fn(() => listChain) } as unknown as SupabaseClient<Database>;
		const repairs = await fetchAssetRepairs('a1', listClient);
		expect(repairs).toHaveLength(1);
		expect(repairs[0].cost).toBe(1500);

		const mutChain = createQueryChain({ data: repairRow, error: null });
		const mutClient = { from: vi.fn(() => mutChain) } as unknown as SupabaseClient<Database>;
		const added = await createAssetRepair(
			{ asset_id: 'a1', repair_date: '2026-11-15', cost: 1500, description: 'Battery' },
			mutClient
		);
		expect(added.cost).toBe(1500);

		await deleteAssetRepair('r1', mutClient);
		expect(mutChain.delete).toHaveBeenCalled();
	});
});
