import { describe, it, expect } from 'vitest';
import {
	calculateCostPerDay,
	calculateDaysOwned,
	formatBDT,
	formatDurationMonthsDays,
	getWarrantyInfo
} from './assets';

describe('assets utilities', () => {
	it('calculateDaysOwned uses today when retired_date is null and clamps >= 0', () => {
		expect(calculateDaysOwned('2026-01-01', null, '2026-01-11')).toBe(10);
		expect(calculateDaysOwned('2026-01-15', null, '2026-01-11')).toBe(0);
	});

	it('calculateDaysOwned stops at retired_date when provided', () => {
		expect(calculateDaysOwned('2026-01-01', '2026-02-01', '2026-12-01')).toBe(31);
	});

	it('calculateCostPerDay factors purchase_price + repair_cost - resale_amount over max(days, 1)', () => {
		const cost = calculateCostPerDay(
			{
				purchase_price: 10000,
				repair_cost: 2000,
				resale_amount: 4000,
				purchase_date: '2026-01-01',
				retired_date: '2026-01-11'
			},
			'2026-12-01'
		);
		expect(cost).toBe(800);

		const sameDay = calculateCostPerDay(
			{
				purchase_price: 5000,
				repair_cost: 0,
				resale_amount: 0,
				purchase_date: '2026-12-01',
				retired_date: null
			},
			'2026-12-01'
		);
		expect(sameDay).toBe(5000);
	});

	it('getWarrantyInfo handles 0 months, active, expired, and month-end clamping', () => {
		expect(getWarrantyInfo('2026-01-01', 0, '2026-06-01')).toEqual({
			state: 'none',
			expiryDate: null
		});

		expect(getWarrantyInfo('2026-01-31', 1, '2026-02-15')).toEqual({
			state: 'active',
			expiryDate: '2026-02-28'
		});

		expect(getWarrantyInfo('2025-01-01', 12, '2026-01-02')).toEqual({
			state: 'expired',
			expiryDate: '2026-01-01'
		});
	});

	it('formatBDT formats currency with ৳ prefix', () => {
		expect(formatBDT(12500)).toBe('৳12,500');
		expect(formatBDT(123.45, 1)).toBe('৳123.5');
	});

	it('formatDurationMonthsDays formats days into years, months, and days', () => {
		expect(formatDurationMonthsDays(0)).toBe('0d');
		expect(formatDurationMonthsDays(15)).toBe('15d');
		expect(formatDurationMonthsDays(31)).toBe('1m 1d');
		expect(formatDurationMonthsDays(400)).toBe('1y 1m 5d');
		expect(formatDurationMonthsDays(1095)).toBe('3y');
	});
});
