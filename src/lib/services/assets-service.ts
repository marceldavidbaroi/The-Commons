import { getSupabaseClient } from '$lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import type {
	Asset,
	AssetCursor,
	AssetFilters,
	AssetRepair,
	AssetSummary,
	CreateAssetPayload,
	CreateAssetRepairPayload,
	UpdateAssetPayload
} from '$lib/types/assets';

export const ASSETS_PAGE_SIZE = 20;

export const ASSET_COLS =
	'id, name, category, purchase_date, purchase_price, repair_cost, warranty_months, target_days, status, retired_date, resale_amount, notes, created_at, updated_at';

export const ASSET_REPAIR_COLS = 'id, asset_id, repair_date, cost, description, created_at';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getClient(client?: SupabaseClient<Database>): any {
	return client || getSupabaseClient();
}

function normalizeAsset(row: Record<string, unknown>): Asset {
	return {
		...(row as unknown as Asset),
		purchase_price: Number(row.purchase_price ?? 0),
		repair_cost: Number(row.repair_cost ?? 0),
		resale_amount: Number(row.resale_amount ?? 0),
		warranty_months: Number(row.warranty_months ?? 0),
		target_days: Number(row.target_days ?? 1095)
	};
}

function normalizeRepair(row: Record<string, unknown>): AssetRepair {
	return {
		...(row as unknown as AssetRepair),
		cost: Number(row.cost ?? 0)
	};
}

/**
 * Fetch a keyset-paginated page of assets (20 per batch) ordered by purchase_date DESC, id DESC.
 */
export async function fetchAssetsPage(
	filters: AssetFilters = {},
	cursor?: AssetCursor,
	customClient?: SupabaseClient<Database>
): Promise<{ items: Asset[]; nextCursor: AssetCursor | null; hasMore: boolean }> {
	const supabase = getClient(customClient);
	let query = supabase
		.from('assets')
		.select(ASSET_COLS)
		.order('purchase_date', { ascending: false })
		.order('id', { ascending: false })
		.limit(ASSETS_PAGE_SIZE + 1);

	if (filters.statusTab === 'active') {
		query = query.eq('status', 'active');
	} else if (filters.statusTab === 'retired') {
		query = query.neq('status', 'active');
	}

	if (filters.category && filters.category !== 'all') {
		query = query.eq('category', filters.category);
	}

	const term = filters.search?.trim();
	if (term) {
		const escaped = term.replace(/[%_,]/g, '');
		if (escaped) {
			query = query.or(`name.ilike.%${escaped}%,category.ilike.%${escaped}%`);
		}
	}

	if (cursor) {
		query = query.or(
			`purchase_date.lt.${cursor.purchase_date},and(purchase_date.eq.${cursor.purchase_date},id.lt.${cursor.id})`
		);
	}

	const { data, error } = await query;
	if (error) throw error;

	const rows = ((data ?? []) as Record<string, unknown>[]).map(normalizeAsset);
	const hasMore = rows.length > ASSETS_PAGE_SIZE;
	const items = hasMore ? rows.slice(0, ASSETS_PAGE_SIZE) : rows;
	const last = items[items.length - 1];

	return {
		items,
		hasMore,
		nextCursor: hasMore && last ? { purchase_date: last.purchase_date, id: last.id } : null
	};
}

/**
 * Fetch aggregate summary metrics across all user assets via Postgres RPC.
 */
export async function fetchAssetSummary(
	customClient?: SupabaseClient<Database>
): Promise<AssetSummary> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase.rpc('get_asset_summary').single();
	if (error) throw error;

	const row = (data ?? {}) as Record<string, unknown>;
	return {
		total_count: Number(row.total_count ?? 0),
		active_count: Number(row.active_count ?? 0),
		total_purchase: Number(row.total_purchase ?? 0),
		total_repair: Number(row.total_repair ?? 0),
		total_resale: Number(row.total_resale ?? 0)
	};
}

export async function createAsset(
	payload: CreateAssetPayload,
	customClient?: SupabaseClient<Database>
): Promise<Asset> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('assets')
		.insert(payload)
		.select(ASSET_COLS)
		.single();

	if (error) throw error;
	return normalizeAsset(data as Record<string, unknown>);
}

export async function updateAsset(
	id: string,
	payload: UpdateAssetPayload,
	customClient?: SupabaseClient<Database>
): Promise<Asset> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('assets')
		.update(payload)
		.eq('id', id)
		.select(ASSET_COLS)
		.single();

	if (error) throw error;
	return normalizeAsset(data as Record<string, unknown>);
}

export async function deleteAsset(
	id: string,
	customClient?: SupabaseClient<Database>
): Promise<void> {
	const supabase = getClient(customClient);
	const { error } = await supabase.from('assets').delete().eq('id', id);
	if (error) throw error;
}

export async function fetchAssetRepairs(
	assetId: string,
	customClient?: SupabaseClient<Database>
): Promise<AssetRepair[]> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('asset_repairs')
		.select(ASSET_REPAIR_COLS)
		.eq('asset_id', assetId)
		.order('repair_date', { ascending: false })
		.order('id', { ascending: false });

	if (error) throw error;
	return ((data ?? []) as Record<string, unknown>[]).map(normalizeRepair);
}

export async function createAssetRepair(
	payload: CreateAssetRepairPayload,
	customClient?: SupabaseClient<Database>
): Promise<AssetRepair> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('asset_repairs')
		.insert(payload)
		.select(ASSET_REPAIR_COLS)
		.single();

	if (error) throw error;
	return normalizeRepair(data as Record<string, unknown>);
}

export async function deleteAssetRepair(
	id: string,
	customClient?: SupabaseClient<Database>
): Promise<void> {
	const supabase = getClient(customClient);
	const { error } = await supabase.from('asset_repairs').delete().eq('id', id);
	if (error) throw error;
}
