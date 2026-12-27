import {
	EXPIRING_SOON_DAYS,
	addDaysIso,
	getMedicineStatus,
	toIsoDateString,
	type CreateMedicineItemPayload,
	type MedicineCursor,
	type MedicineFilters,
	type MedicineItem,
	type MedicineItemType,
	type MedicineStatusTab,
	type MedicineSummary,
	type UpdateMedicineItemPayload
} from '$lib/types/medicine';
import {
	createMedicineItem,
	deleteMedicineItem,
	fetchMedicineItemsPage,
	fetchMedicineSummary,
	updateMedicineItem
} from '$lib/services/medicine-service';

const EMPTY_SUMMARY: MedicineSummary = {
	total_count: 0,
	expiring_soon_count: 0,
	expired_count: 0,
	out_count: 0
};

function expiryBucket(
	expiryDate: string | null,
	todayIso: string
): 'expired' | 'expiring_soon' | null {
	if (!expiryDate) return null;
	if (expiryDate < todayIso) return 'expired';
	if (expiryDate <= addDaysIso(todayIso, EXPIRING_SOON_DAYS)) return 'expiring_soon';
	return null;
}

function applyItemSummaryDelta(
	summary: MedicineSummary,
	item: Pick<MedicineItem, 'expiry_date' | 'quantity'>,
	delta: 1 | -1,
	todayIso: string = toIsoDateString(new Date())
): MedicineSummary {
	const next = {
		...summary,
		total_count: Math.max(0, summary.total_count + delta)
	};
	const bucket = expiryBucket(item.expiry_date, todayIso);
	if (bucket === 'expired') {
		next.expired_count = Math.max(0, next.expired_count + delta);
	} else if (bucket === 'expiring_soon') {
		next.expiring_soon_count = Math.max(0, next.expiring_soon_count + delta);
	}
	if (item.quantity <= 0) {
		next.out_count = Math.max(0, next.out_count + delta);
	}
	return next;
}

class MedicineStore {
	items = $state<MedicineItem[]>([]);
	summary = $state<MedicineSummary>({ ...EMPTY_SUMMARY });
	nextCursor = $state<MedicineCursor | null>(null);
	hasMore = $state(false);
	loading = $state(false);
	initialized = $state(false);

	// Filters
	search = $state('');
	statusTab = $state<MedicineStatusTab>('all');
	typeFilter = $state<MedicineItemType | 'all'>('all');

	private currentFilters(): MedicineFilters {
		return {
			search: this.search,
			statusTab: this.statusTab,
			type: this.typeFilter
		};
	}

	private matchesFilters(item: MedicineItem): boolean {
		const status = getMedicineStatus(item.expiry_date, item.quantity);
		if (this.statusTab === 'expired' && status !== 'expired') return false;
		if (this.statusTab === 'expiring_soon' && status !== 'expiring_soon') return false;
		if (this.statusTab === 'out' && item.quantity > 0) return false;

		if (this.typeFilter !== 'all' && item.type !== this.typeFilter) {
			return false;
		}
		const q = this.search.trim().toLowerCase();
		if (q) {
			const inName = item.name.toLowerCase().includes(q);
			const inPurpose = (item.purpose ?? '').toLowerCase().includes(q);
			const inInstructions = (item.instructions ?? '').toLowerCase().includes(q);
			if (!inName && !inPurpose && !inInstructions) return false;
		}
		return true;
	}

	async loadInitial(force = false): Promise<void> {
		if (this.initialized && !force) return;
		this.loading = true;
		try {
			const [page, summary] = await Promise.all([
				fetchMedicineItemsPage(this.currentFilters()),
				fetchMedicineSummary()
			]);
			this.items = page.items;
			this.nextCursor = page.nextCursor;
			this.hasMore = page.hasMore;
			this.summary = summary;
			this.initialized = true;
		} finally {
			this.loading = false;
		}
	}

	async applyFilters(): Promise<void> {
		this.loading = true;
		try {
			const page = await fetchMedicineItemsPage(this.currentFilters());
			this.items = page.items;
			this.nextCursor = page.nextCursor;
			this.hasMore = page.hasMore;
		} finally {
			this.loading = false;
		}
	}

	async loadMore(): Promise<void> {
		if (!this.hasMore || !this.nextCursor || this.loading) return;
		this.loading = true;
		try {
			const page = await fetchMedicineItemsPage(this.currentFilters(), this.nextCursor);
			const existingIds = new Set(this.items.map((i) => i.id));
			const fresh = page.items.filter((i) => !existingIds.has(i.id));
			this.items = [...this.items, ...fresh];
			this.nextCursor = page.nextCursor;
			this.hasMore = page.hasMore;
		} finally {
			this.loading = false;
		}
	}

	async addItem(payload: CreateMedicineItemPayload): Promise<MedicineItem> {
		const created = await createMedicineItem(payload);
		this.summary = applyItemSummaryDelta(this.summary, created, 1);

		if (this.matchesFilters(created)) {
			this.items = [created, ...this.items];
		}
		return created;
	}

	async saveItem(id: string, payload: UpdateMedicineItemPayload): Promise<MedicineItem> {
		const prev = this.items.find((i) => i.id === id);
		const updated = await updateMedicineItem(id, payload);

		if (prev) {
			const todayIso = toIsoDateString(new Date());
			const removed = applyItemSummaryDelta(this.summary, prev, -1, todayIso);
			this.summary = applyItemSummaryDelta(removed, updated, 1, todayIso);
		}

		if (this.matchesFilters(updated)) {
			this.items = this.items.map((i) => (i.id === id ? updated : i));
		} else {
			this.items = this.items.filter((i) => i.id !== id);
		}

		return updated;
	}

	async removeItem(id: string): Promise<void> {
		const prev = this.items.find((i) => i.id === id);
		await deleteMedicineItem(id);
		this.items = this.items.filter((i) => i.id !== id);

		if (prev) {
			this.summary = applyItemSummaryDelta(this.summary, prev, -1);
		}
	}

	async confirmDeduction(
		id: string,
		deductAmount: number,
		nowIso: string = new Date().toISOString()
	): Promise<MedicineItem | null> {
		const item = this.items.find((i) => i.id === id);
		if (!item) return null;
		const safeDeduct = Math.max(0, deductAmount);
		const nextQty = Math.max(0, Math.round((item.quantity - safeDeduct) * 100) / 100);
		return this.saveItem(id, {
			quantity: nextQty,
			last_deducted_at: nowIso
		});
	}

	async skipPendingDeduction(
		id: string,
		nowIso: string = new Date().toISOString()
	): Promise<MedicineItem> {
		return this.saveItem(id, {
			last_deducted_at: nowIso
		});
	}
}

export const medicineStore = new MedicineStore();
