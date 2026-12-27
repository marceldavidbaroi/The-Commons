import { describe, it, expect, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import {
	computePendingDeduction,
	formatDosePattern,
	getDailyDose,
	getMedicineStatus,
	getSupplyInfo
} from '$lib/types/medicine';
import {
	MEDICINE_ITEM_COLS,
	MEDICINE_PAGE_SIZE,
	createMedicineItem,
	deleteMedicineItem,
	fetchMedicineItemsPage,
	fetchMedicineSummary,
	updateMedicineItem
} from './medicine-service';

function createQueryChain(result: { data: unknown; error: unknown }) {
	const chain: Record<string, unknown> = {};
	const methods = [
		'select',
		'insert',
		'update',
		'delete',
		'eq',
		'lt',
		'gte',
		'lte',
		'not',
		'ilike',
		'or',
		'order',
		'limit',
		'single'
	];
	for (const m of methods) {
		chain[m] = vi.fn(() => {
			if (m === 'single') {
				return Promise.resolve(result);
			}
			return chain;
		});
	}
	chain.then = (resolve: (val: unknown) => void) => resolve(result);
	return chain;
}

describe('getMedicineStatus', () => {
	const today = '2026-12-27';

	it('evaluates expired -> expiring_soon (<=30d) -> out -> ok in priority order', () => {
		expect(getMedicineStatus('2026-12-26', 10, today)).toBe('expired');
		expect(getMedicineStatus('2026-12-27', 10, today)).toBe('expiring_soon');
		expect(getMedicineStatus('2027-01-26', 10, today)).toBe('expiring_soon');
		expect(getMedicineStatus('2027-01-27', 10, today)).toBe('ok');
		expect(getMedicineStatus('2027-01-27', 0, today)).toBe('out');
		expect(getMedicineStatus(null, 0, today)).toBe('out');
		expect(getMedicineStatus(null, 5, today)).toBe('ok');
	});
});

describe('medicine-service', () => {
	it('fetchMedicineItemsPage uses explicit columns, limit(20 + 1), and returns nextCursor', async () => {
		const rows = Array.from({ length: MEDICINE_PAGE_SIZE + 1 }, (_, i) => ({
			id: `00000000-0000-0000-0000-${String(100 - i).padStart(12, '0')}`,
			name: `Med ${i}`,
			type: 'pill',
			purpose: 'Pain relief',
			quantity: '10.00',
			unit: 'tabs',
			expiry_date: null,
			created_at: '2026-12-27T00:00:00Z',
			updated_at: '2026-12-27T00:00:00Z'
		}));

		const chain = createQueryChain({ data: rows, error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		const res = await fetchMedicineItemsPage({}, undefined, mockClient, '2026-12-27');
		expect(chain.select).toHaveBeenCalledWith(MEDICINE_ITEM_COLS);
		expect(chain.limit).toHaveBeenCalledWith(MEDICINE_PAGE_SIZE + 1);
		expect(res.items).toHaveLength(MEDICINE_PAGE_SIZE);
		expect(res.hasMore).toBe(true);
		expect(res.items[0].quantity).toBe(10);
		expect(res.nextCursor).toEqual({
			created_at: '2026-12-27T00:00:00Z',
			id: res.items[MEDICINE_PAGE_SIZE - 1].id
		});
	});

	it('fetchMedicineItemsPage applies expiring_soon, type, search, and cursor filters', async () => {
		const chain = createQueryChain({ data: [], error: null });
		const mockClient = { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		await fetchMedicineItemsPage(
			{ statusTab: 'expiring_soon', search: 'ibu', type: 'pill' },
			{ created_at: '2026-12-26T00:00:00Z', id: 'abc' },
			mockClient,
			'2026-12-27'
		);

		expect(chain.not).toHaveBeenCalledWith('expiry_date', 'is', null);
		expect(chain.gte).toHaveBeenCalledWith('expiry_date', '2026-12-27');
		expect(chain.lte).toHaveBeenCalledWith('expiry_date', '2027-01-26');
		expect(chain.eq).toHaveBeenCalledWith('type', 'pill');
		expect(chain.or).toHaveBeenCalledWith(
			'name.ilike.%ibu%,purpose.ilike.%ibu%,instructions.ilike.%ibu%'
		);
		expect(chain.or).toHaveBeenCalledWith(
			'created_at.lt.2026-12-26T00:00:00Z,and(created_at.eq.2026-12-26T00:00:00Z,id.lt.abc)'
		);
	});

	it('fetchMedicineItemsPage applies expired and out status filters', async () => {
		const expiredChain = createQueryChain({ data: [], error: null });
		const expiredClient = { from: vi.fn(() => expiredChain) } as unknown as SupabaseClient<Database>;
		await fetchMedicineItemsPage({ statusTab: 'expired' }, undefined, expiredClient, '2026-12-27');
		expect(expiredChain.not).toHaveBeenCalledWith('expiry_date', 'is', null);
		expect(expiredChain.lt).toHaveBeenCalledWith('expiry_date', '2026-12-27');

		const outChain = createQueryChain({ data: [], error: null });
		const outClient = { from: vi.fn(() => outChain) } as unknown as SupabaseClient<Database>;
		await fetchMedicineItemsPage({ statusTab: 'out' }, undefined, outClient, '2026-12-27');
		expect(outChain.eq).toHaveBeenCalledWith('quantity', 0);
	});

	it('fetchMedicineSummary calls get_medicine_summary RPC and normalizes counts', async () => {
		const chain = createQueryChain({
			data: { total_count: '12', expiring_soon_count: '3', expired_count: '1', out_count: '2' },
			error: null
		});
		const mockClient = { rpc: vi.fn(() => chain) } as unknown as SupabaseClient<Database>;

		const summary = await fetchMedicineSummary(mockClient);
		expect(mockClient.rpc).toHaveBeenCalledWith('get_medicine_summary');
		expect(summary).toEqual({
			total_count: 12,
			expiring_soon_count: 3,
			expired_count: 1,
			out_count: 2
		});
	});

	it('create, update, and delete medicine items return normalized records', async () => {
		const row = {
			id: 'med-1',
			name: 'Paracetamol',
			type: 'pill',
			purpose: null,
			quantity: '20',
			unit: 'tabs',
			expiry_date: null,
			created_at: '2026-12-27T00:00:00Z',
			updated_at: '2026-12-27T00:00:00Z'
		};

		const createChain = createQueryChain({ data: row, error: null });
		const createClient = { from: vi.fn(() => createChain) } as unknown as SupabaseClient<Database>;
		const created = await createMedicineItem(
			{ name: 'Paracetamol', type: 'pill', purpose: null, quantity: 20, unit: 'tabs', expiry_date: null },
			createClient
		);
		expect(created.quantity).toBe(20);
		expect(created.purpose).toBeNull();
		expect(created.expiry_date).toBeNull();

		const updateChain = createQueryChain({ data: { ...row, quantity: '18' }, error: null });
		const updateClient = { from: vi.fn(() => updateChain) } as unknown as SupabaseClient<Database>;
		const updated = await updateMedicineItem('med-1', { quantity: 18 }, updateClient);
		expect(updated.quantity).toBe(18);

		const deleteChain = createQueryChain({ data: null, error: null });
		const deleteClient = { from: vi.fn(() => deleteChain) } as unknown as SupabaseClient<Database>;
		await expect(deleteMedicineItem('med-1', deleteClient)).resolves.toBeUndefined();
		expect(deleteChain.eq).toHaveBeenCalledWith('id', 'med-1');
	});
});

describe('medicine schedule & pending deduction', () => {
	it('computes daily dose and dose pattern', () => {
		expect(
			getDailyDose({ morning_dose: 1, evening_dose: 0.5, night_dose: 1 })
		).toBe(2.5);
		expect(
			formatDosePattern({
				intake_mode: 'scheduled',
				morning_dose: 1,
				evening_dose: 0,
				night_dose: 1
			})
		).toBe('1-0-1');
		expect(
			formatDosePattern({
				intake_mode: 'as_needed',
				morning_dose: 1,
				evening_dose: 0,
				night_dose: 1
			})
		).toBe('As needed');
	});

	it('computes pending deduction across elapsed Morning (08:00), Evening (17:00), Night (21:00) slots', () => {
		const baseItem = {
			intake_mode: 'scheduled' as const,
			quantity: 10,
			morning_dose: 1,
			evening_dose: 0,
			night_dose: 1,
			course_start_date: null,
			course_end_date: null,
			last_deducted_at: new Date(2026, 11, 26, 12, 0, 0).toISOString(),
			created_at: new Date(2026, 11, 26, 7, 0, 0).toISOString()
		};

		// Dec 26 12:00 -> Dec 27 19:00: Dec 26 Night (21:00) + Dec 27 Morning (08:00) = 2 slots
		const now = new Date(2026, 11, 27, 19, 0, 0);
		const res = computePendingDeduction(baseItem, now);
		expect(res.dueSlots).toBe(2);
		expect(res.pendingAmount).toBe(2);
		expect(res.slotBreakdown).toEqual({ morning: 1, evening: 0, night: 1 });
	});

	it('respects course_end_date and as_needed mode', () => {
		const endedCourse = {
			intake_mode: 'scheduled' as const,
			quantity: 10,
			morning_dose: 1,
			evening_dose: 1,
			night_dose: 1,
			course_start_date: '2026-12-20',
			course_end_date: '2026-12-25',
			last_deducted_at: new Date(2026, 11, 26, 0, 0, 0).toISOString(),
			created_at: new Date(2026, 11, 20, 0, 0, 0).toISOString()
		};
		expect(computePendingDeduction(endedCourse, new Date(2026, 11, 27, 19, 0, 0)).pendingAmount).toBe(0);

		const asNeeded = { ...endedCourse, intake_mode: 'as_needed' as const };
		expect(computePendingDeduction(asNeeded, new Date(2026, 11, 27, 19, 0, 0)).pendingAmount).toBe(0);
	});

	it('computes supply days left and low-stock flag', () => {
		const info = getSupplyInfo(
			{
				intake_mode: 'scheduled',
				quantity: 5,
				morning_dose: 1,
				evening_dose: 0,
				night_dose: 1,
				course_end_date: null
			},
			'2026-12-27'
		);
		expect(info).toEqual({
			dailyDose: 2,
			daysLeft: 2.5,
			isLowStock: true,
			courseDaysLeft: null,
			courseCompleted: false
		});
	});
});
