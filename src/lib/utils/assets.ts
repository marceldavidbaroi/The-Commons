import type { Asset } from '$lib/types/assets';

const MS_PER_DAY = 86_400_000;

/**
 * Returns today's local date formatted as YYYY-MM-DD.
 */
export function getTodayIsoDate(): string {
	const now = new Date();
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, '0');
	const d = String(now.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

function parseUtcDayMs(dateStr: string): number {
	const parts = dateStr.split('-').map((p) => parseInt(p, 10));
	if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
		return Number.NaN;
	}
	return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

/**
 * Days owned between purchase_date and (retired_date ?? today), clamped to >= 0.
 */
export function calculateDaysOwned(
	purchaseDate: string,
	retiredDate?: string | null,
	todayStr: string = getTodayIsoDate()
): number {
	const startMs = parseUtcDayMs(purchaseDate);
	const endMs = parseUtcDayMs(retiredDate || todayStr);
	if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 0;
	return Math.max(0, Math.floor((endMs - startMs) / MS_PER_DAY));
}

/**
 * Net cost per day: (purchase_price + repair_cost - resale_amount) / max(days_owned, 1).
 */
export function calculateCostPerDay(
	asset: Pick<Asset, 'purchase_price' | 'repair_cost' | 'resale_amount' | 'purchase_date' | 'retired_date'>,
	todayStr: string = getTodayIsoDate()
): number {
	const days = Math.max(calculateDaysOwned(asset.purchase_date, asset.retired_date, todayStr), 1);
	const netCost = Number(asset.purchase_price) + Number(asset.repair_cost) - Number(asset.resale_amount);
	return netCost / days;
}

export interface WarrantyInfo {
	state: 'none' | 'active' | 'expired';
	expiryDate: string | null;
}

/**
 * Computes warranty status and expiration date (YYYY-MM-DD) from purchase_date + warranty_months.
 */
export function getWarrantyInfo(
	purchaseDate: string,
	warrantyMonths: number,
	todayStr: string = getTodayIsoDate()
): WarrantyInfo {
	if (!warrantyMonths || warrantyMonths <= 0) {
		return { state: 'none', expiryDate: null };
	}

	const parts = purchaseDate.split('-').map((p) => parseInt(p, 10));
	if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
		return { state: 'none', expiryDate: null };
	}

	const [year, month, day] = parts;
	const target = new Date(Date.UTC(year, month - 1 + warrantyMonths, 1));
	const lastDayOfTargetMonth = new Date(
		Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
	).getUTCDate();
	target.setUTCDate(Math.min(day, lastDayOfTargetMonth));

	const expiryDate = target.toISOString().slice(0, 10);
	return {
		state: expiryDate >= todayStr ? 'active' : 'expired',
		expiryDate
	};
}

/**
 * Formats a numeric amount in BDT (৳).
 */
export function formatBDT(amount: number, fractionDigits = 0): string {
	const value = Number.isFinite(amount) ? amount : 0;
	const formatted = new Intl.NumberFormat('en-US', {
		minimumFractionDigits: fractionDigits,
		maximumFractionDigits: fractionDigits === 0 ? 2 : fractionDigits
	}).format(value);
	return `৳${formatted}`;
}

/**
 * Formats a day count into years, months, and days (e.g. "1y 2m 5d", "3y", "15d").
 */
export function formatDurationMonthsDays(totalDays: number): string {
	const safeDays = Math.max(0, Math.floor(totalDays));
	if (safeDays === 0) return '0d';

	const years = Math.floor(safeDays / 365);
	const remAfterYears = safeDays - years * 365;
	const months = Math.floor((remAfterYears * 12) / 365);
	const remDays = Math.max(0, remAfterYears - Math.round((months * 365) / 12));

	const parts: string[] = [];
	if (years > 0) parts.push(`${years}y`);
	if (months > 0) parts.push(`${months}m`);
	if (remDays > 0) parts.push(`${remDays}d`);
	return parts.join(' ') || '0d';
}
