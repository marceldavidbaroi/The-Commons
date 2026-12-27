export type PantryStatus = 'stocked' | 'low' | 'out';

export type PantryStatusTab = 'all' | PantryStatus;

export type PantryItemType =
	| 'food'
	| 'spices'
	| 'produce'
	| 'paper'
	| 'cleaning'
	| 'pest'
	| 'personal'
	| 'other';

export const PANTRY_ITEM_TYPES: readonly PantryItemType[] = [
	'food',
	'spices',
	'produce',
	'paper',
	'cleaning',
	'pest',
	'personal',
	'other'
] as const;

export const PANTRY_TYPE_INFO: Record<
	PantryItemType,
	{ label: string; description: string }
> = {
	food: {
		label: 'Food',
		description: 'Rice, lentils, oil, snacks, dry goods, beverages'
	},
	spices: {
		label: 'Spices',
		description: 'Spices, salt, sugar, seasonings, herbs, masala'
	},
	produce: {
		label: 'Produce',
		description: 'Fresh fruits, vegetables, dairy, eggs'
	},
	paper: {
		label: 'Paper',
		description: 'Tissue, paper towels, toilet paper, napkins, foil/wrap'
	},
	cleaning: {
		label: 'Cleaning',
		description: 'Dish soap, detergent, floor cleaner, sponges, trash bags'
	},
	pest: {
		label: 'Pest',
		description: 'Mosquito repellent, coils, sprays, traps'
	},
	personal: {
		label: 'Personal',
		description: 'Soap, shampoo, toothpaste, handwash, sanitizer'
	},
	other: {
		label: 'Other',
		description: 'Batteries, lightbulbs, miscellaneous household supplies'
	}
};

export const PANTRY_UNIT_PRESETS = [
	'pcs',
	'pack',
	'bottle',
	'jar',
	'can',
	'box',
	'roll',
	'bag',
	'tube',
	'sachet',
	'kg',
	'g',
	'L',
	'ml'
] as const;

export interface PantryItem {
	id: string;
	description: string;
	type: PantryItemType;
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
	type?: PantryItemType | 'all';
}

export interface CreatePantryItemPayload {
	description: string;
	type?: PantryItemType;
	quantity: number;
	unit: string;
	baseline?: number;
	expiry_date?: string | null;
}

export interface UpdatePantryItemPayload {
	description?: string;
	type?: PantryItemType;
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
