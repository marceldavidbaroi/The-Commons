export type AssetStatus = 'active' | 'retired' | 'broken' | 'sold' | 'lost' | 'gifted';

export type AssetStatusTab = 'all' | 'active' | 'retired';

export const ASSET_STATUSES: readonly AssetStatus[] = [
	'active',
	'retired',
	'broken',
	'sold',
	'lost',
	'gifted'
] as const;

export const ASSET_CATEGORY_PRESETS = [
	'general',
	'electronics',
	'computing',
	'mobile',
	'audio',
	'camera',
	'appliance',
	'kitchen',
	'furniture',
	'gear',
	'tools',
	'vehicle',
	'gaming',
	'accessories'
] as const;

export interface Asset {
	id: string;
	name: string;
	category: string;
	purchase_date: string;
	purchase_price: number;
	repair_cost: number;
	warranty_months: number;
	target_days: number;
	status: AssetStatus;
	retired_date: string | null;
	resale_amount: number;
	notes: string | null;
	created_at: string;
	updated_at: string;
}

export interface AssetRepair {
	id: string;
	asset_id: string;
	repair_date: string;
	cost: number;
	description: string | null;
	created_at: string;
}

export interface AssetSummary {
	total_count: number;
	active_count: number;
	total_purchase: number;
	total_repair: number;
	total_resale: number;
}

export interface AssetCursor {
	purchase_date: string;
	id: string;
}

export interface AssetFilters {
	search?: string;
	statusTab?: AssetStatusTab;
	category?: string;
}

export interface CreateAssetPayload {
	name: string;
	category: string;
	purchase_date: string;
	purchase_price: number;
	warranty_months: number;
	target_days: number;
	status?: AssetStatus;
	retired_date?: string | null;
	resale_amount?: number;
	notes?: string | null;
}

export interface UpdateAssetPayload {
	name?: string;
	category?: string;
	purchase_date?: string;
	purchase_price?: number;
	warranty_months?: number;
	target_days?: number;
	status?: AssetStatus;
	retired_date?: string | null;
	resale_amount?: number;
	notes?: string | null;
}

export interface CreateAssetRepairPayload {
	asset_id: string;
	repair_date: string;
	cost: number;
	description?: string | null;
}
