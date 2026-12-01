import {
	ASSET_CATEGORY_PRESETS,
	type Asset,
	type AssetCursor,
	type AssetFilters,
	type AssetRepair,
	type AssetStatusTab,
	type AssetSummary,
	type CreateAssetPayload,
	type CreateAssetRepairPayload,
	type UpdateAssetPayload
} from '$lib/types/assets';
import {
	createAsset,
	createAssetRepair,
	deleteAsset,
	deleteAssetRepair,
	fetchAssetRepairs,
	fetchAssetSummary,
	fetchAssetsPage,
	updateAsset
} from '$lib/services/assets-service';

const EMPTY_SUMMARY: AssetSummary = {
	total_count: 0,
	active_count: 0,
	total_purchase: 0,
	total_repair: 0,
	total_resale: 0
};

function sortAssets(list: Asset[]): Asset[] {
	return [...list].sort((a, b) => {
		if (a.purchase_date !== b.purchase_date) {
			return b.purchase_date.localeCompare(a.purchase_date);
		}
		return b.id.localeCompare(a.id);
	});
}

function sortRepairs(list: AssetRepair[]): AssetRepair[] {
	return [...list].sort((a, b) => {
		if (a.repair_date !== b.repair_date) {
			return b.repair_date.localeCompare(a.repair_date);
		}
		return b.id.localeCompare(a.id);
	});
}

class AssetsStore {
	assets = $state<Asset[]>([]);
	summary = $state<AssetSummary>({ ...EMPTY_SUMMARY });
	nextCursor = $state<AssetCursor | null>(null);
	hasMore = $state(false);
	loading = $state(false);
	initialized = $state(false);

	// Filters
	search = $state('');
	statusTab = $state<AssetStatusTab>('all');
	categoryFilter = $state('all');

	// Repairs cache keyed by asset_id
	repairsByAsset = $state<Record<string, AssetRepair[]>>({});
	repairsLoading = $state(false);

	categories = $derived.by(() => {
		const set = new Set<string>(ASSET_CATEGORY_PRESETS);
		for (const asset of this.assets) {
			if (asset.category) set.add(asset.category);
		}
		return Array.from(set).sort((a, b) => a.localeCompare(b));
	});

	private currentFilters(): AssetFilters {
		return {
			search: this.search,
			statusTab: this.statusTab,
			category: this.categoryFilter
		};
	}

	private matchesFilters(asset: Asset): boolean {
		if (this.statusTab === 'active' && asset.status !== 'active') return false;
		if (this.statusTab === 'retired' && asset.status === 'active') return false;
		if (this.categoryFilter !== 'all' && asset.category !== this.categoryFilter) return false;
		const q = this.search.trim().toLowerCase();
		if (q) {
			const hit =
				asset.name.toLowerCase().includes(q) || asset.category.toLowerCase().includes(q);
			if (!hit) return false;
		}
		return true;
	}

	async loadInitial(force = false): Promise<void> {
		if (this.initialized && !force) return;
		this.loading = true;
		try {
			const [page, summary] = await Promise.all([
				fetchAssetsPage(this.currentFilters()),
				fetchAssetSummary()
			]);
			this.assets = page.items;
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
			const page = await fetchAssetsPage(this.currentFilters());
			this.assets = page.items;
			this.nextCursor = page.nextCursor;
			this.hasMore = page.hasMore;
		} finally {
			this.loading = false;
		}
	}

	async loadMore(): Promise<void> {
		if (this.loading || !this.hasMore || !this.nextCursor) return;
		this.loading = true;
		try {
			const page = await fetchAssetsPage(this.currentFilters(), this.nextCursor);
			const existingIds = new Set(this.assets.map((a) => a.id));
			const appended = page.items.filter((a) => !existingIds.has(a.id));
			this.assets = [...this.assets, ...appended];
			this.nextCursor = page.nextCursor;
			this.hasMore = page.hasMore;
		} finally {
			this.loading = false;
		}
	}

	async addAsset(payload: CreateAssetPayload): Promise<Asset> {
		const created = await createAsset(payload);
		if (this.matchesFilters(created)) {
			this.assets = sortAssets([created, ...this.assets]);
		}
		this.summary = {
			total_count: this.summary.total_count + 1,
			active_count: this.summary.active_count + (created.status === 'active' ? 1 : 0),
			total_purchase: this.summary.total_purchase + created.purchase_price,
			total_repair: this.summary.total_repair + created.repair_cost,
			total_resale: this.summary.total_resale + created.resale_amount
		};
		return created;
	}

	async editAsset(id: string, payload: UpdateAssetPayload): Promise<Asset> {
		const previous = this.assets.find((a) => a.id === id);
		const updated = await updateAsset(id, payload);

		if (this.matchesFilters(updated)) {
			const exists = this.assets.some((a) => a.id === id);
			const next = exists
				? this.assets.map((a) => (a.id === id ? updated : a))
				: [updated, ...this.assets];
			this.assets = sortAssets(next);
		} else {
			this.assets = this.assets.filter((a) => a.id !== id);
		}

		if (previous) {
			const prevActive = previous.status === 'active' ? 1 : 0;
			const nextActive = updated.status === 'active' ? 1 : 0;
			this.summary = {
				total_count: this.summary.total_count,
				active_count: this.summary.active_count + (nextActive - prevActive),
				total_purchase:
					this.summary.total_purchase + (updated.purchase_price - previous.purchase_price),
				total_repair: this.summary.total_repair + (updated.repair_cost - previous.repair_cost),
				total_resale: this.summary.total_resale + (updated.resale_amount - previous.resale_amount)
			};
		}

		return updated;
	}

	async removeAsset(id: string): Promise<void> {
		const existing = this.assets.find((a) => a.id === id);
		await deleteAsset(id);
		this.assets = this.assets.filter((a) => a.id !== id);

		if (id in this.repairsByAsset) {
			const nextRepairs = { ...this.repairsByAsset };
			delete nextRepairs[id];
			this.repairsByAsset = nextRepairs;
		}

		if (existing) {
			this.summary = {
				total_count: Math.max(0, this.summary.total_count - 1),
				active_count: Math.max(
					0,
					this.summary.active_count - (existing.status === 'active' ? 1 : 0)
				),
				total_purchase: Math.max(0, this.summary.total_purchase - existing.purchase_price),
				total_repair: Math.max(0, this.summary.total_repair - existing.repair_cost),
				total_resale: Math.max(0, this.summary.total_resale - existing.resale_amount)
			};
		}
	}

	async loadRepairs(assetId: string, force = false): Promise<AssetRepair[]> {
		if (!force && this.repairsByAsset[assetId]) {
			return this.repairsByAsset[assetId];
		}
		this.repairsLoading = true;
		try {
			const repairs = await fetchAssetRepairs(assetId);
			this.repairsByAsset = { ...this.repairsByAsset, [assetId]: repairs };
			return repairs;
		} finally {
			this.repairsLoading = false;
		}
	}

	async addRepair(payload: CreateAssetRepairPayload): Promise<AssetRepair> {
		const created = await createAssetRepair(payload);
		const current = this.repairsByAsset[payload.asset_id] ?? [];
		this.repairsByAsset = {
			...this.repairsByAsset,
			[payload.asset_id]: sortRepairs([created, ...current])
		};

		this.assets = this.assets.map((asset) =>
			asset.id === payload.asset_id
				? { ...asset, repair_cost: asset.repair_cost + created.cost }
				: asset
		);

		this.summary = {
			...this.summary,
			total_repair: this.summary.total_repair + created.cost
		};

		return created;
	}

	async removeRepair(assetId: string, repairId: string): Promise<void> {
		const current = this.repairsByAsset[assetId] ?? [];
		const target = current.find((r) => r.id === repairId);
		await deleteAssetRepair(repairId);

		this.repairsByAsset = {
			...this.repairsByAsset,
			[assetId]: current.filter((r) => r.id !== repairId)
		};

		if (target) {
			this.assets = this.assets.map((asset) =>
				asset.id === assetId
					? { ...asset, repair_cost: Math.max(0, asset.repair_cost - target.cost) }
					: asset
			);

			this.summary = {
				...this.summary,
				total_repair: Math.max(0, this.summary.total_repair - target.cost)
			};
		}
	}
}

export const assetsStore = new AssetsStore();
