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

export type MedicineIntakeMode = 'as_needed' | 'scheduled';

export const MEDICINE_SLOT_HOURS = {
	morning: 8,
	evening: 17,
	night: 21
} as const;

export const LOW_SUPPLY_DAYS = 3;

export interface MedicineItem {
	id: string;
	name: string;
	type: MedicineItemType;
	purpose: string | null;
	quantity: number;
	unit: string;
	expiry_date: string | null;
	intake_mode: MedicineIntakeMode;
	morning_dose: number;
	evening_dose: number;
	night_dose: number;
	instructions: string | null;
	course_start_date: string | null;
	course_end_date: string | null;
	last_deducted_at: string | null;
	created_at: string;
	updated_at: string;
}

export interface PendingDeductionInfo {
	pendingAmount: number;
	dueSlots: number;
	slotBreakdown: {
		morning: number;
		evening: number;
		night: number;
	};
}

export interface MedicineSupplyInfo {
	dailyDose: number;
	daysLeft: number;
	isLowStock: boolean;
	courseDaysLeft: number | null;
	courseCompleted: boolean;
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
	intake_mode?: MedicineIntakeMode;
	morning_dose?: number;
	evening_dose?: number;
	night_dose?: number;
	instructions?: string | null;
	course_start_date?: string | null;
	course_end_date?: string | null;
	last_deducted_at?: string | null;
}

export interface UpdateMedicineItemPayload {
	name?: string;
	type?: MedicineItemType;
	purpose?: string | null;
	quantity?: number;
	unit?: string;
	expiry_date?: string | null;
	intake_mode?: MedicineIntakeMode;
	morning_dose?: number;
	evening_dose?: number;
	night_dose?: number;
	instructions?: string | null;
	course_start_date?: string | null;
	course_end_date?: string | null;
	last_deducted_at?: string | null;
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

function roundTwo(n: number): number {
	return Math.round(n * 100) / 100;
}

export function getDailyDose(
	item: Pick<MedicineItem, 'morning_dose' | 'evening_dose' | 'night_dose'>
): number {
	return roundTwo((item.morning_dose || 0) + (item.evening_dose || 0) + (item.night_dose || 0));
}

export function formatDosePattern(
	item: Pick<MedicineItem, 'intake_mode' | 'morning_dose' | 'evening_dose' | 'night_dose'>
): string {
	if (item.intake_mode !== 'scheduled') return 'As needed';
	return `${item.morning_dose || 0}-${item.evening_dose || 0}-${item.night_dose || 0}`;
}

function parseLocalDateStart(isoDate: string): number {
	const [y, m, d] = isoDate.split('-').map(Number);
	return new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
}

function parseLocalDateEnd(isoDate: string): number {
	const [y, m, d] = isoDate.split('-').map(Number);
	return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
}

/**
 * Compute pending deduction for a scheduled medicine based on Morning (08:00),
 * Evening (17:00), and Night (21:00) local cutoff hours since last_deducted_at (or created_at).
 */
export function computePendingDeduction(
	item: Pick<
		MedicineItem,
		| 'intake_mode'
		| 'quantity'
		| 'morning_dose'
		| 'evening_dose'
		| 'night_dose'
		| 'course_start_date'
		| 'course_end_date'
		| 'last_deducted_at'
		| 'created_at'
	>,
	now: Date = new Date()
): PendingDeductionInfo {
	const empty: PendingDeductionInfo = {
		pendingAmount: 0,
		dueSlots: 0,
		slotBreakdown: { morning: 0, evening: 0, night: 0 }
	};

	if (item.intake_mode !== 'scheduled' || item.quantity <= 0) return empty;
	const dailyDose = getDailyDose(item);
	if (dailyDose <= 0) return empty;

	const anchorIso = item.last_deducted_at ?? item.created_at;
	const anchorTs = new Date(anchorIso).getTime();
	if (Number.isNaN(anchorTs)) return empty;

	let effectiveStart = anchorTs;
	if (item.course_start_date && isValidIsoDate(item.course_start_date)) {
		effectiveStart = Math.max(effectiveStart, parseLocalDateStart(item.course_start_date));
	}

	let effectiveEnd = now.getTime();
	if (item.course_end_date && isValidIsoDate(item.course_end_date)) {
		effectiveEnd = Math.min(effectiveEnd, parseLocalDateEnd(item.course_end_date));
	}

	if (effectiveEnd <= effectiveStart) return empty;

	const startDay = new Date(effectiveStart);
	startDay.setHours(0, 0, 0, 0);
	const endDay = new Date(effectiveEnd);
	endDay.setHours(0, 0, 0, 0);

	const slots: Array<{ key: 'morning' | 'evening' | 'night'; hour: number; dose: number }> = [
		{ key: 'morning', hour: MEDICINE_SLOT_HOURS.morning, dose: item.morning_dose || 0 },
		{ key: 'evening', hour: MEDICINE_SLOT_HOURS.evening, dose: item.evening_dose || 0 },
		{ key: 'night', hour: MEDICINE_SLOT_HOURS.night, dose: item.night_dose || 0 }
	];

	let pendingAmount = 0;
	let dueSlots = 0;
	const slotBreakdown = { morning: 0, evening: 0, night: 0 };

	const cursor = new Date(startDay.getTime());
	const MAX_DAYS = 365;
	let daysChecked = 0;

	while (cursor.getTime() <= endDay.getTime() && daysChecked < MAX_DAYS) {
		for (const slot of slots) {
			if (slot.dose <= 0) continue;
			const slotTs = new Date(
				cursor.getFullYear(),
				cursor.getMonth(),
				cursor.getDate(),
				slot.hour,
				0,
				0,
				0
			).getTime();

			if (slotTs > effectiveStart && slotTs <= effectiveEnd) {
				pendingAmount += slot.dose;
				dueSlots += 1;
				slotBreakdown[slot.key] += 1;
			}
		}
		cursor.setDate(cursor.getDate() + 1);
		daysChecked += 1;
	}

	return {
		pendingAmount: roundTwo(pendingAmount),
		dueSlots,
		slotBreakdown
	};
}

/**
 * Compute remaining days of supply and course completion status for scheduled medicines.
 */
export function getSupplyInfo(
	item: Pick<
		MedicineItem,
		'intake_mode' | 'quantity' | 'morning_dose' | 'evening_dose' | 'night_dose' | 'course_end_date'
	>,
	todayIso: string = toIsoDateString(new Date())
): MedicineSupplyInfo | null {
	if (item.intake_mode !== 'scheduled') return null;
	const dailyDose = getDailyDose(item);
	if (dailyDose <= 0) return null;

	const daysLeft = Math.floor((item.quantity / dailyDose) * 10) / 10;
	const isLowStock = item.quantity > 0 && (daysLeft <= LOW_SUPPLY_DAYS || item.quantity < dailyDose);

	let courseDaysLeft: number | null = null;
	let courseCompleted = false;

	if (item.course_end_date && isValidIsoDate(item.course_end_date)) {
		if (item.course_end_date < todayIso) {
			courseCompleted = true;
			courseDaysLeft = 0;
		} else {
			const [ty, tm, td] = todayIso.split('-').map(Number);
			const [ey, em, ed] = item.course_end_date.split('-').map(Number);
			courseDaysLeft = Math.round(
				(Date.UTC(ey, em - 1, ed) - Date.UTC(ty, tm - 1, td)) / 86400000
			) + 1;
		}
	}

	return {
		dailyDose,
		daysLeft,
		isLowStock,
		courseDaysLeft,
		courseCompleted
	};
}
