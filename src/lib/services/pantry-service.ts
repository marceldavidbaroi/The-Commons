import { getSupabaseClient } from '$lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import type {
	CreatePantryItemPayload,
	PantryCursor,
	PantryFilters,
	PantryItem,
	PantrySummary,
	UpdatePantryItemPayload
} from '$lib/types/pantry';

export const PANTRY_PAGE_SIZE = 20;

export const PANTRY_ITEM_COLS =
	'id, description, type, quantity, unit, baseline, expiry_date, created_at, updated_at';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getClient(client?: SupabaseClient<Database>): any {
	return client || getSupabaseClient();
}

function normalizePantryItem(row: Record<string, unknown>): PantryItem {
	return {
		...(row as unknown as PantryItem),
		type: (row.type as PantryItem['type']) ?? 'food',
		quantity: Number(row.quantity ?? 0),
		baseline: Number(row.baseline ?? 0),
		expiry_date: (row.expiry_date as string | null) ?? null
	};
}

/**
 * Fetch a cursor-paginated page of pantry items (20 per batch) ordered by created_at DESC, id DESC.
 */
export async function fetchPantryItemsPage(
	filters: PantryFilters = {},
	cursor?: PantryCursor,
	customClient?: SupabaseClient<Database>
): Promise<{ items: PantryItem[]; nextCursor: PantryCursor | null; hasMore: boolean }> {
	const supabase = getClient(customClient);
	let query = supabase
		.from('pantry_items')
		.select(PANTRY_ITEM_COLS)
		.order('created_at', { ascending: false })
		.order('id', { ascending: false })
		.limit(PANTRY_PAGE_SIZE + 1);

	if (filters.statusTab && filters.statusTab !== 'all') {
		query = query.eq('status', filters.statusTab);
	}

	if (filters.type && filters.type !== 'all') {
		query = query.eq('type', filters.type);
	}

	const term = filters.search?.trim();
	if (term) {
		const escaped = term.replace(/[%_,]/g, '');
		if (escaped) {
			query = query.ilike('description', `%${escaped}%`);
		}
	}

	if (cursor) {
		query = query.or(
			`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`
		);
	}

	const { data, error } = await query;
	if (error) throw error;

	const rows = ((data ?? []) as Record<string, unknown>[]).map(normalizePantryItem);
	const hasMore = rows.length > PANTRY_PAGE_SIZE;
	const items = hasMore ? rows.slice(0, PANTRY_PAGE_SIZE) : rows;
	const last = items[items.length - 1];

	return {
		items,
		hasMore,
		nextCursor: hasMore && last ? { created_at: last.created_at, id: last.id } : null
	};
}

/**
 * Fetch aggregate pantry status counts across all user items via Postgres RPC.
 */
export async function fetchPantrySummary(
	customClient?: SupabaseClient<Database>
): Promise<PantrySummary> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase.rpc('get_pantry_summary').single();
	if (error) throw error;

	const row = (data ?? {}) as Record<string, unknown>;
	return {
		total_count: Number(row.total_count ?? 0),
		stocked_count: Number(row.stocked_count ?? 0),
		low_count: Number(row.low_count ?? 0),
		out_count: Number(row.out_count ?? 0)
	};
}

export async function createPantryItem(
	payload: CreatePantryItemPayload,
	customClient?: SupabaseClient<Database>
): Promise<PantryItem> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('pantry_items')
		.insert(payload)
		.select(PANTRY_ITEM_COLS)
		.single();

	if (error) throw error;
	return normalizePantryItem(data as Record<string, unknown>);
}

export async function updatePantryItem(
	id: string,
	payload: UpdatePantryItemPayload,
	customClient?: SupabaseClient<Database>
): Promise<PantryItem> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('pantry_items')
		.update(payload)
		.eq('id', id)
		.select(PANTRY_ITEM_COLS)
		.single();

	if (error) throw error;
	return normalizePantryItem(data as Record<string, unknown>);
}

export async function deletePantryItem(
	id: string,
	customClient?: SupabaseClient<Database>
): Promise<void> {
	const supabase = getClient(customClient);
	const { error } = await supabase.from('pantry_items').delete().eq('id', id);
	if (error) throw error;
}
