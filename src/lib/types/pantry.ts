export type PantryStatus = 'stocked' | 'low' | 'out';

export type PantryStatusTab = 'all' | PantryStatus;

export const PANTRY_UNIT_PRESETS = [
	'pcs',
	'kg',
	'g',
	'L',
	'ml',
	'pack',
	'bottle',
	'jar',
	'can',
	'box'
] as const;

export interface PantryItem {
	id: string;
	description: string;
	quantity: number;
	unit: string;
	baseline: number;
	expiry_date: string | null;
	created_at: string;
	updated_at: string;
}

export interface PantrySummary {
	total_count: number;
	stocked_count: number;
	low_count: number;
	out_count: number;
}

export interface PantryCursor {
	created_at: string;
	id: string;
}

export interface PantryFilters {
	search?: string;
	statusTab?: PantryStatusTab;
}

export interface CreatePantryItemPayload {
	description: string;
	quantity: number;
	unit: string;
	baseline?: number;
	expiry_date?: string | null;
}

export interface UpdatePantryItemPayload {
	description?: string;
	quantity?: number;
	unit?: string;
	baseline?: number;
	expiry_date?: string | null;
}

/**
 * Derive traffic-light stock status from quantity and baseline.
 * Evaluated in order: quantity === 0 -> 'out', quantity >= baseline -> 'stocked', else 'low'.
 */
export function getPantryStatus(quantity: number, baseline: number): PantryStatus {
	if (quantity <= 0) return 'out';
	if (quantity >= baseline) return 'stocked';
	return 'low';
}
