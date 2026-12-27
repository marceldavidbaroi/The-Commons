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

export function isValidIsoDate(val: string): boolean {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
	const [y, m, d] = val.split('-').map(Number);
	const dt = new Date(Date.UTC(y, m - 1, d));
	return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * Normalize YYYY-MM (or YYYY-MM-) to the last day of that month (YYYY-MM-DD),
 * or validate a full YYYY-MM-DD date. Returns null if invalid.
 */
export function normalizeExpiryDate(val: string): string | null {
	const trimmed = val.trim();
	const ymMatch = /^(\d{4})-(\d{2})-?$/.exec(trimmed);
	if (ymMatch) {
		const y = Number(ymMatch[1]);
		const m = Number(ymMatch[2]);
		if (m < 1 || m > 12) return null;
		const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
		return `${ymMatch[1]}-${ymMatch[2]}-${String(lastDay).padStart(2, '0')}`;
	}
	return isValidIsoDate(trimmed) ? trimmed : null;
}

export function formatIsoDateInput(raw: string, prev: string): string {
	const digits = raw.replace(/\D/g, '').slice(0, 8);
	const isDeleting = raw.length < prev.length;

	if (digits.length < 4) return digits;
	if (digits.length === 4) return isDeleting ? digits : `${digits}-`;
	if (digits.length < 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
	if (digits.length === 6) {
		return isDeleting
			? `${digits.slice(0, 4)}-${digits.slice(4)}`
			: `${digits.slice(0, 4)}-${digits.slice(4, 6)}-`;
	}
	return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

export function addDaysIso(isoDate: string, days: number): string {
	const [y, m, d] = isoDate.split('-').map(Number);
	const dt = new Date(Date.UTC(y, m - 1, d + days));
	return dt.toISOString().slice(0, 10);
}

export type ExpiryRemainingTone = 'expired' | 'critical' | 'warning' | 'caution' | 'safe' | 'none';

export interface ExpiryRemainingInfo {
	label: string;
	tone: ExpiryRemainingTone;
}

function diffCalendarMonthsDays(startIso: string, endIso: string): { months: number; days: number } {
	const [sy, sm, sd] = startIso.split('-').map(Number);
	const [ey, em, ed] = endIso.split('-').map(Number);
	let months = (ey - sy) * 12 + (em - sm);
	let days = ed - sd;
	if (days < 0) {
		months -= 1;
		const daysInPrevMonth = new Date(Date.UTC(ey, em - 1, 0)).getUTCDate();
		days += daysInPrevMonth;
	}
	return { months, days };
}

function formatMonthsDays(months: number, days: number): string {
	if (months > 0 && days > 0) return `${months}mo ${days}d`;
	if (months > 0) return `${months}mo`;
	return `${days}d`;
}

/**
 * Compute remaining months & days before expiryDate and an emphasis tone based on interval:
 * expired (< 0d), critical (<= 30d), warning (<= 90d), caution (<= 180d), safe (> 180d).
 */
export function getRemainingExpiryInfo(
	expiryDate: string | null,
	todayIso: string = toIsoDateString(new Date())
): ExpiryRemainingInfo {
	if (!expiryDate || !isValidIsoDate(expiryDate)) {
		return { label: '—', tone: 'none' };
	}
	if (expiryDate === todayIso) {
		return { label: 'Today', tone: 'critical' };
	}
	if (expiryDate < todayIso) {
		const { months, days } = diffCalendarMonthsDays(expiryDate, todayIso);
		return { label: `${formatMonthsDays(months, days)} ago`, tone: 'expired' };
	}

	const { months, days } = diffCalendarMonthsDays(todayIso, expiryDate);
	const [ty, tm, td] = todayIso.split('-').map(Number);
	const [ey, em, ed] = expiryDate.split('-').map(Number);
	const totalDays = Math.round(
		(Date.UTC(ey, em - 1, ed) - Date.UTC(ty, tm - 1, td)) / 86400000
	);

	let tone: ExpiryRemainingTone = 'safe';
	if (totalDays <= EXPIRING_SOON_DAYS) tone = 'critical';
	else if (totalDays <= 90) tone = 'warning';
	else if (totalDays <= 180) tone = 'caution';

	return { label: formatMonthsDays(months, days), tone };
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
