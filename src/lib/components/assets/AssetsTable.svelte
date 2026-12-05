<script lang="ts">
	import type { Asset } from '$lib/types/assets';
	import {
		calculateCostPerDay,
		calculateDaysOwned,
		formatBDT,
		formatDurationMonthsDays,
		getWarrantyInfo
	} from '$lib/utils/assets';

	interface Props {
		assets: Asset[];
		onSelect: (asset: Asset) => void;
	}

	let { assets, onSelect }: Props = $props();
</script>

<div class="assets-table-wrap">
	<table class="assets-table">
		<thead>
			<tr>
				<th>Asset</th>
				<th>Purchased</th>
				<th>Invested</th>
				<th>Cost / Day</th>
				<th>Warranty</th>
				<th>Lifespan</th>
				<th>Status</th>
			</tr>
		</thead>
		<tbody>
			{#each assets as asset (asset.id)}
				{@const daysOwned = calculateDaysOwned(asset.purchase_date, asset.retired_date)}
				{@const costPerDay = calculateCostPerDay(asset)}
				{@const warranty = getWarrantyInfo(asset.purchase_date, asset.warranty_months)}
				{@const pct = Math.min(100, Math.round((daysOwned / Math.max(asset.target_days, 1)) * 100))}
				<tr onclick={() => onSelect(asset)} tabindex="0" onkeydown={(e) => e.key === 'Enter' && onSelect(asset)}>
					<td>
						<div class="assets-cell-main">{asset.name}</div>
						<span class="assets-category-tag">{asset.category}</span>
					</td>
					<td class="assets-num">
						<div>{asset.purchase_date}</div>
						<div class="assets-cell-sub">{formatDurationMonthsDays(daysOwned)} owned</div>
					</td>
					<td class="assets-num">
						<div>{formatBDT(asset.purchase_price)}</div>
						{#if asset.repair_cost > 0}
							<div class="assets-cell-sub">+{formatBDT(asset.repair_cost)} repairs</div>
						{/if}
					</td>
					<td class="assets-num">
						<div>{formatBDT(costPerDay, 1)}/day</div>
						{#if asset.resale_amount > 0}
							<div class="assets-cell-sub">-{formatBDT(asset.resale_amount)} resale</div>
						{/if}
					</td>
					<td>
						{#if warranty.state === 'none'}
							<span class="assets-cell-sub">—</span>
						{:else if warranty.state === 'active'}
							<span class="assets-warranty-active">Active</span>
							<div class="assets-cell-sub">until {warranty.expiryDate}</div>
						{:else}
							<span class="assets-warranty-expired">Expired</span>
							<div class="assets-cell-sub">{warranty.expiryDate}</div>
						{/if}
					</td>
					<td class="assets-lifespan-wrap">
						<div class="assets-lifespan-bar" title="{pct}% of {asset.target_days}d target">
							<div
								class="assets-lifespan-fill"
								class:complete={pct >= 100}
								style="width: {pct}%"
							></div>
						</div>
						<div class="assets-cell-sub assets-num">
							{formatDurationMonthsDays(daysOwned)} / {formatDurationMonthsDays(asset.target_days)}
						</div>
					</td>
					<td>
						<span class="assets-status-pill {asset.status}">{asset.status}</span>
						{#if asset.status !== 'active' && asset.retired_date}
							<div class="assets-cell-sub assets-num">{asset.retired_date}</div>
						{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
