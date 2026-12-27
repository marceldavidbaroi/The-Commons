import {
	getPantryStatus,
	type CreatePantryItemPayload,
	type PantryCursor,
	type PantryFilters,
	type PantryItem,
	type PantryItemType,
	type PantryStatus,
	type PantryStatusTab,
	type PantrySummary,
	type UpdatePantryItemPayload
} from '$lib/types/pantry';
import {
	createPantryItem,
	deletePantryItem,
	fetchPantryItemsPage,
	fetchPantrySummary,
	updatePantryItem
} from '$lib/services/pantry-service';

const EMPTY_SUMMARY: PantrySummary = {
	total_count: 0,
	stocked_count: 0,
	low_count: 0,
	out_count: 0
};

function statusSummaryKey(status: PantryStatus): keyof Omit<PantrySummary, 'total_count'> {
	if (status === 'stocked') return 'stocked_count';
	if (status === 'low') return 'low_count';
	return 'out_count';
}

function adjustSummaryDelta(
	summary: PantrySummary,
	status: PantryStatus,
	delta: 1 | -1
): PantrySummary {
	const key = statusSummaryKey(status);
	return {
		...summary,
		total_count: Math.max(0, summary.total_count + delta),
		[key]: Math.max(0, summary[key] + delta)
	};
}

class PantryStore {
	items = $state<PantryItem[]>([]);
	summary = $state<PantrySummary>({ ...EMPTY_SUMMARY });
	nextCursor = $state<PantryCursor | null>(null);
	hasMore = $state(false);
	loading = $state(false);
	initialized = $state(false);

	// Filters
	search = $state('');
	statusTab = $state<PantryStatusTab>('all');
	typeFilter = $state<PantryItemType | 'all'>('all');

	private currentFilters(): PantryFilters {
		return {
			search: this.search,
			statusTab: this.statusTab,
			type: this.typeFilter
		};
	}

	private matchesFilters(item: PantryItem): boolean {
		if (
			this.statusTab !== 'all' &&
			getPantryStatus(item.quantity, item.baseline) !== this.statusTab
		) {
			return false;
		}
		if (this.typeFilter !== 'all' && item.type !== this.typeFilter) {
			return false;
		}
		const q = this.search.trim().toLowerCase();
		if (q && !item.description.toLowerCase().includes(q)) {
			return false;
		}
		return true;
	}

	async loadInitial(force = false): Promise<void> {
		if (this.initialized && !force) return;
		this.loading = true;
		try {
			const [page, summary] = await Promise.all([
				fetchPantryItemsPage(this.currentFilters()),
				fetchPantrySummary()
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
			const page = await fetchPantryItemsPage(this.currentFilters());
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
			const page = await fetchPantryItemsPage(this.currentFilters(), this.nextCursor);
			const existingIds = new Set(this.items.map((i) => i.id));
			const fresh = page.items.filter((i) => !existingIds.has(i.id));
			this.items = [...this.items, ...fresh];
			this.nextCursor = page.nextCursor;
			this.hasMore = page.hasMore;
		} finally {
			this.loading = false;
		}
	}

	async addItem(payload: CreatePantryItemPayload): Promise<PantryItem> {
		const created = await createPantryItem(payload);
		const status = getPantryStatus(created.quantity, created.baseline);
		this.summary = adjustSummaryDelta(this.summary, status, 1);

		if (this.matchesFilters(created)) {
			this.items = [created, ...this.items];
		}
		return created;
	}

	async saveItem(id: string, payload: UpdatePantryItemPayload): Promise<PantryItem> {
		const prev = this.items.find((i) => i.id === id);
		const updated = await updatePantryItem(id, payload);

		if (prev) {
			const prevStatus = getPantryStatus(prev.quantity, prev.baseline);
			const nextStatus = getPantryStatus(updated.quantity, updated.baseline);
			if (prevStatus !== nextStatus) {
				const prevKey = statusSummaryKey(prevStatus);
				const nextKey = statusSummaryKey(nextStatus);
				this.summary = {
					...this.summary,
					[prevKey]: Math.max(0, this.summary[prevKey] - 1),
					[nextKey]: this.summary[nextKey] + 1
				};
			}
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
		await deletePantryItem(id);

		this.items = this.items.filter((i) => i.id !== id);
		if (prev) {
			const status = getPantryStatus(prev.quantity, prev.baseline);
			this.summary = adjustSummaryDelta(this.summary, status, -1);
		}
	}
}

export const pantryStore = new PantryStore();
