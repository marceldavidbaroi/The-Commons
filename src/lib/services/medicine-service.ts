import { getSupabaseClient } from '$lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import {
	EXPIRING_SOON_DAYS,
	addDaysIso,
	toIsoDateString,
	type CreateMedicineItemPayload,
	type MedicineCursor,
	type MedicineFilters,
	type MedicineItem,
	type MedicineSummary,
	type UpdateMedicineItemPayload
} from '$lib/types/medicine';

export const MEDICINE_PAGE_SIZE = 20;

export const MEDICINE_ITEM_COLS =
	'id, name, type, purpose, quantity, unit, expiry_date, intake_mode, morning_dose, evening_dose, night_dose, instructions, course_start_date, course_end_date, last_deducted_at, created_at, updated_at';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getClient(client?: SupabaseClient<Database>): any {
	return client || getSupabaseClient();
}

function normalizeMedicineItem(row: Record<string, unknown>): MedicineItem {
	return {
		...(row as unknown as MedicineItem),
		type: (row.type as MedicineItem['type']) ?? 'pill',
		purpose: (row.purpose as string | null) ?? null,
		quantity: Number(row.quantity ?? 0),
		unit: (row.unit as string) ?? 'tabs',
		expiry_date: (row.expiry_date as string | null) ?? null,
		intake_mode: row.intake_mode === 'scheduled' ? 'scheduled' : 'as_needed',
		morning_dose: Number(row.morning_dose ?? 0),
		evening_dose: Number(row.evening_dose ?? 0),
		night_dose: Number(row.night_dose ?? 0),
		instructions: (row.instructions as string | null) ?? null,
		course_start_date: (row.course_start_date as string | null) ?? null,
		course_end_date: (row.course_end_date as string | null) ?? null,
		last_deducted_at: (row.last_deducted_at as string | null) ?? null
	};
}

/**
 * Fetch a cursor-paginated page of medicine items (20 per batch) ordered by created_at DESC, id DESC.
 */
export async function fetchMedicineItemsPage(
	filters: MedicineFilters = {},
	cursor?: MedicineCursor,
	customClient?: SupabaseClient<Database>,
	todayIso: string = toIsoDateString(new Date())
): Promise<{ items: MedicineItem[]; nextCursor: MedicineCursor | null; hasMore: boolean }> {
	const supabase = getClient(customClient);
	let query = supabase
		.from('medicine_items')
		.select(MEDICINE_ITEM_COLS)
		.order('created_at', { ascending: false })
		.order('id', { ascending: false })
		.limit(MEDICINE_PAGE_SIZE + 1);

	if (filters.statusTab === 'expired') {
		query = query.not('expiry_date', 'is', null).lt('expiry_date', todayIso);
	} else if (filters.statusTab === 'expiring_soon') {
		const warnCutoff = addDaysIso(todayIso, EXPIRING_SOON_DAYS);
		query = query
			.not('expiry_date', 'is', null)
			.gte('expiry_date', todayIso)
			.lte('expiry_date', warnCutoff);
	} else if (filters.statusTab === 'out') {
		query = query.eq('quantity', 0);
	}

	if (filters.type && filters.type !== 'all') {
		query = query.eq('type', filters.type);
	}

	const term = filters.search?.trim();
	if (term) {
		const escaped = term.replace(/[%_,]/g, '');
		if (escaped) {
			query = query.or(
				`name.ilike.%${escaped}%,purpose.ilike.%${escaped}%,instructions.ilike.%${escaped}%`
			);
		}
	}

	if (cursor) {
		query = query.or(
			`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`
		);
	}

	const { data, error } = await query;
	if (error) throw error;

	const rows = ((data ?? []) as Record<string, unknown>[]).map(normalizeMedicineItem);
	const hasMore = rows.length > MEDICINE_PAGE_SIZE;
	const items = hasMore ? rows.slice(0, MEDICINE_PAGE_SIZE) : rows;
	const last = items[items.length - 1];

	return {
		items,
		hasMore,
		nextCursor: hasMore && last ? { created_at: last.created_at, id: last.id } : null
	};
}

/**
 * Fetch aggregate medicine counts across all user items via Postgres RPC.
 */
export async function fetchMedicineSummary(
	customClient?: SupabaseClient<Database>
): Promise<MedicineSummary> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase.rpc('get_medicine_summary').single();
	if (error) throw error;

	const row = (data ?? {}) as Record<string, unknown>;
	return {
		total_count: Number(row.total_count ?? 0),
		expiring_soon_count: Number(row.expiring_soon_count ?? 0),
		expired_count: Number(row.expired_count ?? 0),
		out_count: Number(row.out_count ?? 0)
	};
}

export async function createMedicineItem(
	payload: CreateMedicineItemPayload,
	customClient?: SupabaseClient<Database>
): Promise<MedicineItem> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('medicine_items')
		.insert(payload)
		.select(MEDICINE_ITEM_COLS)
		.single();

	if (error) throw error;
	return normalizeMedicineItem(data as Record<string, unknown>);
}

export async function updateMedicineItem(
	id: string,
	payload: UpdateMedicineItemPayload,
	customClient?: SupabaseClient<Database>
): Promise<MedicineItem> {
	const supabase = getClient(customClient);
	const { data, error } = await supabase
		.from('medicine_items')
		.update(payload)
		.eq('id', id)
		.select(MEDICINE_ITEM_COLS)
		.single();

	if (error) throw error;
	return normalizeMedicineItem(data as Record<string, unknown>);
}

export async function deleteMedicineItem(
	id: string,
	customClient?: SupabaseClient<Database>
): Promise<void> {
	const supabase = getClient(customClient);
	const { error } = await supabase.from('medicine_items').delete().eq('id', id);
	if (error) throw error;
}
