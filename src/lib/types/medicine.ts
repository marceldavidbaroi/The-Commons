export type MedicineItemType =
	| 'pill'
	| 'liquid'
	| 'cream'
	| 'bandage'
	| 'drops'
	| 'spray'
	| 'other';

export const MEDICINE_ITEM_TYPES: readonly MedicineItemType[] = [
	'pill',
	'liquid',
	'cream',
	'bandage',
	'drops',
	'spray',
	'other'
] as const;

export const MEDICINE_TYPE_INFO: Record<
	MedicineItemType,
	{ label: string; description: string; defaultUnit: string }
> = {
	pill: {
		label: 'Pill',
		description: 'Tablets, capsules, caplets, lozenges',
		defaultUnit: 'tabs'
	},
	liquid: {
		label: 'Liquid',
		description: 'Syrups, oral solutions, suspensions, tonics',
		defaultUnit: 'ml'
	},
	cream: {
		label: 'Cream',
		description: 'Ointments, gels, balms, topical creams',
		defaultUnit: 'tubes'
	},
	bandage: {
		label: 'Bandage',
		description: 'Adhesive bandages, gauze, tape, dressings',
		defaultUnit: 'pcs'
	},
	drops: {
		label: 'Drops',
		description: 'Eye drops, ear drops, nasal drops',
		defaultUnit: 'bottles'
	},
	spray: {
		label: 'Spray',
		description: 'Nasal sprays, throat sprays, antiseptic sprays',
		defaultUnit: 'bottles'
	},
	other: {
		label: 'Other',
		description: 'Thermometers, inhalers, sachets, first-aid tools',
		defaultUnit: 'pcs'
	}
};

export const MEDICINE_UNIT_PRESETS = [
	'tabs',
	'caps',
	'ml',
	'L',
	'tubes',
	'pcs',
	'bottles',
	'packs',
	'boxes',
	'sachets',
	'rolls'
] as const;

export const EXPIRING_SOON_DAYS = 30;

export type MedicineStatus = 'expired' | 'expiring_soon' | 'out' | 'ok';

export type MedicineStatusTab = 'all' | 'expiring_soon' | 'expired' | 'out';

export interface MedicineItem {
	id: string;
	name: string;
	type: MedicineItemType;
	purpose: string | null;
	quantity: number;
	unit: string;
	expiry_date: string | null;
	created_at: string;
	updated_at: string;
}

export interface MedicineSummary {
	total_count: number;
	expiring_soon_count: number;
	expired_count: number;
	out_count: number;
}

export interface MedicineCursor {
	created_at: string;
	id: string;
}

export interface MedicineFilters {
	search?: string;
	statusTab?: MedicineStatusTab;
	type?: MedicineItemType | 'all';
}

export interface CreateMedicineItemPayload {
	name: string;
	type?: MedicineItemType;
	purpose?: string | null;
	quantity: number;
	unit: string;
	expiry_date?: string | null;
}

export interface UpdateMedicineItemPayload {
	name?: string;
	type?: MedicineItemType;
	purpose?: string | null;
	quantity?: number;
	unit?: string;
	expiry_date?: string | null;
}

export function toIsoDateString(date: Date): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
	const [y, m, d] = isoDate.split('-').map(Number);
	const dt = new Date(Date.UTC(y, m - 1, d + days));
	return dt.toISOString().slice(0, 10);
}

/**
 * Evaluate item status in priority order:
 * expired -> expiring_soon (<= 30 days) -> out (quantity = 0) -> ok
 */
export function getMedicineStatus(
	expiryDate: string | null,
	quantity: number,
	todayIso: string = toIsoDateString(new Date())
): MedicineStatus {
	if (expiryDate) {
		if (expiryDate < todayIso) return 'expired';
		const warnCutoff = addDaysIso(todayIso, EXPIRING_SOON_DAYS);
		if (expiryDate <= warnCutoff) return 'expiring_soon';
	}
	if (quantity <= 0) return 'out';
	return 'ok';
}
