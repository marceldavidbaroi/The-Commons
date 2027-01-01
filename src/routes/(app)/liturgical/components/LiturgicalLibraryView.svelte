<script lang="ts">
	import {
		LIBRARY_CATEGORIES,
		type LibraryCategoryId,
		type LibraryEntry,
	} from "$lib/liturgical/content";
	import { getLiturgicalDay, toIsoDate } from "$lib/liturgical/engine";
	import { FIXED_EVENTS } from "$lib/liturgical/data/fixed-events";
	import { LECTIONARY } from "$lib/liturgical/data/lectionary";
	import {
		renderLiturgicalMarkdown,
		renderPrayerMarkdown,
		splitPrayerBody,
		type PrayerLang
	} from "$lib/liturgical/utils";
	import type { LiturgicalDay } from "$lib/liturgical/types";
	import PrayerInfoButton from "./PrayerInfoButton.svelte";
	import ApostlesFlowChart from "./ApostlesFlowChart.svelte";
	import ApostlesMissionMap from "./ApostlesMissionMap.svelte";
	import FollowersMissionMap from "./FollowersMissionMap.svelte";
	import JesusJourneyMap from "./JesusJourneyMap.svelte";
	import MapPlaceDrawer from "./MapPlaceDrawer.svelte";

	interface Props {
		category: LibraryCategoryId;
		year: number;
		selectedEntrySlug?: string;
		apostlesViewMode?: "chart" | "list";
		onSelectDay?: (day: LiturgicalDay) => void;
	}

	let {
		category,
		year,
		selectedEntrySlug = $bindable(""),
		apostlesViewMode = $bindable<"chart" | "list">("list"),
		onSelectDay,
	}: Props = $props();

	const activeCategoryMeta = $derived(
		LIBRARY_CATEGORIES.find((c) => c.id === category) ??
			LIBRARY_CATEGORIES[0],
	);

	type MapGroup = "jesus" | "apostles" | "followers";

	const MAP_GROUPS: Array<{
		id: MapGroup;
		label: string;
		label_bn: string;
	}> = [
		{ id: "jesus", label: "Jesus", label_bn: "যিশুর যাত্রাপথ" },
		{ id: "apostles", label: "Disciples", label_bn: "প্রেরিতদের যাত্রা" },
		{ id: "followers", label: "Followers", label_bn: "শিষ্যদের যাত্রা" },
	];

	const entries = $derived(activeCategoryMeta?.entries ?? []);

	let mapGroup = $state<MapGroup>("jesus");
	let activeMapPlace = $state<LibraryEntry | null>(null);
	let prayerLang = $state<PrayerLang>("bn");

	const visibleEntries = $derived(
		category === "map"
			? entries.filter((e) => (e.map_group ?? "jesus") === mapGroup)
			: entries,
	);

	const activeMapIndex = $derived(
		activeMapPlace
			? visibleEntries.findIndex((e) => e.slug === activeMapPlace!.slug)
			: -1,
	);

	let selectedSlugByCategory = $state<
		Partial<Record<LibraryCategoryId, string>>
	>({});

	$effect(() => {
		if (
			selectedEntrySlug &&
			selectedSlugByCategory[category] !== selectedEntrySlug
		) {
			selectedSlugByCategory[category] = selectedEntrySlug;
		}
	});

	const isAllOverviewSelected = $derived(
		category === "apostles" &&
			(selectedSlugByCategory.apostles === "__all__" ||
				selectedEntrySlug === "all"),
	);

	const selectedEntry = $derived.by<LibraryEntry | null>(() => {
		if (category === "map" || isAllOverviewSelected) return null;
		const slug = selectedSlugByCategory[category];
		if (slug) {
			const match = visibleEntries.find((e) => e.slug === slug);
			if (match) return match;
		}
		return visibleEntries[0] ?? null;
	});

	const selectedPrayerParts = $derived(
		selectedEntry?.prayerDoc ? splitPrayerBody(selectedEntry.body) : null,
	);
	const hasBilingualPrayer = $derived(
		Boolean(selectedPrayerParts?.en && selectedPrayerParts?.bn),
	);

	function selectMapGroup(group: MapGroup) {
		mapGroup = group;
		activeMapPlace = null;
	}

	function openMapPlace(entry: LibraryEntry) {
		activeMapPlace = entry;
	}

	function selectAllOverview() {
		selectedSlugByCategory[category] = "__all__";
		selectedEntrySlug = "all";
	}

	function selectEntry(entry: LibraryEntry) {
		selectedSlugByCategory[category] = entry.slug;
		selectedEntrySlug = entry.slug;
	}

	function inspectFeastDate(dateKey: string) {
		if (!onSelectDay) return;
		const [mm, dd] = dateKey.split("-").map(Number);
		if (!mm || !dd) return;
		const day = getLiturgicalDay(toIsoDate(year, mm, dd), {
			fixedEvents: FIXED_EVENTS,
			lectionary: LECTIONARY,
		});
		onSelectDay(day);
	}
</script>

<div class="split-layout" class:wide-left={category === "apostles"}>
	<!-- Left Pane: Circular Flow Chart (for Apostles) or Flat Scannable List -->
	<div class="left-col">
		{#if category === "apostles"}
			<div
				class="view-switch"
				role="group"
				aria-label="Apostles view mode"
			>
				<button
					type="button"
					class="switch-btn"
					class:active={apostlesViewMode === "chart"}
					onclick={() => (apostlesViewMode = "chart")}
				>
					Circle Flow
				</button>
				<button
					type="button"
					class="switch-btn"
					class:active={apostlesViewMode === "list"}
					onclick={() => (apostlesViewMode = "list")}
				>
					List ({entries.length})
				</button>
			</div>

			{#if apostlesViewMode === "chart"}
				<ApostlesFlowChart
					{entries}
					selectedSlug={selectedEntry?.slug ?? null}
					onSelect={selectEntry}
				/>
			{:else}
				<aside
					class="list-pane"
					aria-label="{activeCategoryMeta?.label ??
						'Library'} entries"
				>
					<button
						type="button"
						class="entry-row"
						class:active={isAllOverviewSelected}
						onclick={selectAllOverview}
					>
						<span class="entry-top">
							<span class="entry-title-en">
								All (Apostolic Flow Chart)
							</span>
							<span class="role-tag overview">Chart</span>
						</span>
						<span class="entry-title-bn" lang="bn">
							সকল প্রেরিত ও শিষ্য (পূর্ণ বৃত্তাকার চিত্র)
						</span>
					</button>
					{#each entries as entry (entry.slug)}
						<button
							type="button"
							class="entry-row"
							class:active={selectedEntry?.slug === entry.slug}
							onclick={() => selectEntry(entry)}
						>
							<span class="entry-top">
								<span class="entry-title-en">
									{entry.title_en}
								</span>
								{#if entry.role}
									<span
										class="role-tag"
										class:follower={entry.role ===
											"follower"}
									>
										{entry.role === "apostle"
											? "Twelve"
											: "Follower"}
									</span>
								{/if}
							</span>
							{#if entry.title_bn}
								<span class="entry-title-bn" lang="bn">
									{entry.title_bn}
								</span>
							{/if}
						</button>
					{/each}
				</aside>
			{/if}
		{:else if category === "map"}
			<aside class="list-pane" aria-label="Map groups">
				{#each MAP_GROUPS as grp (grp.id)}
					{@const count = entries.filter(
						(e) => (e.map_group ?? "jesus") === grp.id,
					).length}
					<button
						type="button"
						class="entry-row"
						class:active={mapGroup === grp.id}
						onclick={() => selectMapGroup(grp.id)}
					>
						<span class="entry-top">
							<span class="entry-title-en">{grp.label}</span>
							<span class="role-tag overview">
								{count > 0 ? `${count} stops` : "Soon"}
							</span>
						</span>
						<span class="entry-title-bn" lang="bn">
							{grp.label_bn}
						</span>
					</button>
				{/each}
			</aside>
		{:else}
			<aside
				class="list-pane"
				aria-label="{activeCategoryMeta?.label ?? 'Library'} entries"
			>
				{#each visibleEntries as entry (entry.slug)}
					<button
						type="button"
						class="entry-row"
						class:active={selectedEntry?.slug === entry.slug}
						onclick={() => selectEntry(entry)}
					>
						<span class="entry-title-en">{entry.title_en}</span>
						{#if entry.title_bn}
							<span class="entry-title-bn" lang="bn">
								{entry.title_bn}
							</span>
						{/if}
					</button>
				{/each}
			</aside>
		{/if}
	</div>

	<!-- Right Pane: Bilingual Markdown Reader or Overview Map/Chart -->
	<section class="reader-pane" aria-label="Library reader">
		{#if category === "map"}
			{#if visibleEntries.length === 0}
				<div class="reader-empty">
					{mapGroup === "apostles"
						? "Disciples' mission maps coming soon."
						: "Followers' mission maps coming soon."}
				</div>
			{:else}
				<header class="reader-header">
					<div>
						<div class="reader-kicker">
							{mapGroup === "apostles"
								? "Jerusalem to the Nations • AD 30–100"
								: mapGroup === "followers"
									? "Mediterranean & Near East • AD 30–97"
									: "Holy Land & Egypt • c. 6 BC – AD 30"}
						</div>
						<h2 class="reader-title">
							{mapGroup === "apostles"
								? "Where the Twelve Apostles Went"
								: mapGroup === "followers"
									? "Where the Early Followers Went"
									: "Where Jesus Went (From → To)"}
						</h2>
						<p class="reader-title-bn" lang="bn">
							{mapGroup === "apostles"
								? "জেরুজালেম থেকে বিভিন্ন দেশে বারোজন প্রেরিতের মিশন যাত্রা"
								: mapGroup === "followers"
									? "প্রাথমিক শিষ্য, সুসমাচার লেখক ও সহচরদের মিশন যাত্রা"
									: "যিশুর জন্ম থেকে স্বর্গারোহণ পর্যন্ত যাত্রাপথ ও স্থানগুলোর বর্তমান নাম"}
						</p>
					</div>
				</header>
				<div class="reader-body overview-body">
					{#if mapGroup === "apostles"}
						<ApostlesMissionMap
							entries={visibleEntries}
							selectedSlug={activeMapPlace?.slug ?? null}
							onSelect={openMapPlace}
						/>
					{:else if mapGroup === "followers"}
						<FollowersMissionMap
							entries={visibleEntries}
							selectedSlug={activeMapPlace?.slug ?? null}
							onSelect={openMapPlace}
						/>
					{:else}
						<JesusJourneyMap
							entries={visibleEntries}
							selectedSlug={activeMapPlace?.slug ?? null}
							onSelect={openMapPlace}
						/>
					{/if}
				</div>
			{/if}
		{:else if isAllOverviewSelected}
			<header class="reader-header">
				<div>
					<div class="reader-kicker">
						Apostles &amp; Followers &bull; Overview
					</div>
					<h2 class="reader-title">Apostolic Mission Flow</h2>
					<p class="reader-title-bn" lang="bn">
						খ্রিস্ট থেকে প্রেরিত ও প্রাথমিক শিষ্যদের প্রবাহচিত্র
					</p>
				</div>
			</header>
			<div class="reader-body overview-body">
				<ApostlesFlowChart
					{entries}
					selectedSlug={null}
					variant="full"
					onSelect={selectEntry}
				/>

				<!-- Before -> Calling -> Later Table -->
				<section
					class="journey-section"
					aria-label="Before and after transformation"
				>
					<h3 class="section-heading">
						Before &rarr; Calling &rarr; Later
						<span class="section-heading-bn" lang="bn">
							আগে কী ছিলেন &rarr; আহ্বান &rarr; পরে কী হলেন
						</span>
					</h3>
					<div class="journey-table-wrap">
						<table class="journey-table">
							<thead>
								<tr>
									<th>Name</th>
									<th>Before</th>
									<th>How Chosen / Called</th>
									<th>What They Became Later</th>
								</tr>
							</thead>
							<tbody>
								{#each visibleEntries as entry (entry.slug)}
									<tr
										onclick={() => selectEntry(entry)}
										class="journey-row"
									>
										<td>
											<div class="cell-name">
												<span class="j-name-en">
													{entry.title_en}
												</span>
												{#if entry.title_bn}
													<span
														class="j-name-bn"
														lang="bn"
													>
														{entry.title_bn}
													</span>
												{/if}
											</div>
										</td>
										<td>
											<div class="j-en">
												{entry.before ?? "—"}
											</div>
											{#if entry.before_bn}
												<div class="j-bn" lang="bn">
													{entry.before_bn}
												</div>
											{/if}
										</td>
										<td>
											<div class="j-en">
												{entry.called ?? "—"}
											</div>
											{#if entry.called_bn}
												<div class="j-bn" lang="bn">
													{entry.called_bn}
												</div>
											{/if}
										</td>
										<td>
											<div class="j-en">
												{entry.later ?? "—"}
											</div>
											{#if entry.later_bn}
												<div class="j-bn" lang="bn">
													{entry.later_bn}
												</div>
											{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</section>
			</div>
		{:else if selectedEntry}
			<header class="reader-header">
				<div>
					<div class="reader-kicker">
						{activeCategoryMeta?.label ?? selectedEntry.category}
						{#if selectedEntry.subtitle}
							&bull; {selectedEntry.subtitle}
						{/if}
					</div>
					<h2 class="reader-title">{selectedEntry.title_en}</h2>
					{#if selectedEntry.title_bn}
						<p class="reader-title-bn" lang="bn">
							{selectedEntry.title_bn}
						</p>
					{/if}
				</div>
				{#if selectedEntry.prayerDoc || (selectedEntry.feast_date && onSelectDay)}
					<div class="reader-actions">
						{#if hasBilingualPrayer}
							<div
								class="lang-toggle"
								role="group"
								aria-label="Prayer language"
							>
								<button
									type="button"
									class="lang-btn"
									class:active={prayerLang === "bn"}
									aria-pressed={prayerLang === "bn"}
									lang="bn"
									onclick={() => (prayerLang = "bn")}
								>
									বাংলা
								</button>
								<button
									type="button"
									class="lang-btn"
									class:active={prayerLang === "en"}
									aria-pressed={prayerLang === "en"}
									onclick={() => (prayerLang = "en")}
								>
									English
								</button>
							</div>
						{/if}
						{#if selectedEntry.prayerDoc}
							<PrayerInfoButton
								prayer={selectedEntry.prayerDoc}
								defaultLang={prayerLang}
							/>
						{/if}
						{#if selectedEntry.feast_date && onSelectDay}
							<button
								type="button"
								class="inspect-btn"
								onclick={() =>
									inspectFeastDate(selectedEntry.feast_date!)}
							>
								View Feast Day
							</button>
						{/if}
					</div>
				{/if}
			</header>
			<div
				class="reader-body markdown-body"
				class:prayer-bn={hasBilingualPrayer && prayerLang === "bn"}
				class:prayer-en={hasBilingualPrayer && prayerLang === "en"}
				lang={hasBilingualPrayer ? prayerLang : undefined}
			>
				{#if hasBilingualPrayer}
					{@html renderPrayerMarkdown(selectedEntry.body, prayerLang)}
				{:else}
					{@html renderLiturgicalMarkdown(selectedEntry.body, {
						stripLeadingH1: true,
					})}
				{/if}
				{#if selectedEntry.prayerDoc?.source_en || selectedEntry.prayerDoc?.source_bn}
					<footer class="prayer-source">
						{#if hasBilingualPrayer && prayerLang === "bn"}
							{#if selectedEntry.prayerDoc.source_bn}
								<span lang="bn">
									সূত্র: {selectedEntry.prayerDoc.source_bn}
									{#if selectedEntry.prayerDoc.status_bn === "draft"}
										<span class="source-status">(draft)</span>
									{/if}
								</span>
							{/if}
						{:else if hasBilingualPrayer && prayerLang === "en"}
							{#if selectedEntry.prayerDoc.source_en}
								<span>
									Source: {selectedEntry.prayerDoc.source_en}
									{#if selectedEntry.prayerDoc.status_en === "draft"}
										<span class="source-status">(draft)</span>
									{/if}
								</span>
							{/if}
						{:else}
							{#if selectedEntry.prayerDoc.source_en}
								<span>
									Source: {selectedEntry.prayerDoc.source_en}
									{#if selectedEntry.prayerDoc.status_en === "draft"}
										<span class="source-status">(draft)</span>
									{/if}
								</span>
							{/if}
							{#if selectedEntry.prayerDoc.source_bn}
								<span lang="bn">
									সূত্র: {selectedEntry.prayerDoc.source_bn}
									{#if selectedEntry.prayerDoc.status_bn === "draft"}
										<span class="source-status">(draft)</span>
									{/if}
								</span>
							{/if}
						{/if}
					</footer>
				{/if}
			</div>
		{:else}
			<div class="reader-empty">No entries in this category yet.</div>
		{/if}
	</section>
</div>

<MapPlaceDrawer
	place={activeMapPlace}
	onClose={() => (activeMapPlace = null)}
	hasPrev={activeMapIndex > 0}
	hasNext={activeMapIndex >= 0 && activeMapIndex < visibleEntries.length - 1}
	onPrev={() => {
		if (activeMapIndex > 0) activeMapPlace = visibleEntries[activeMapIndex - 1];
	}}
	onNext={() => {
		if (activeMapIndex >= 0 && activeMapIndex < visibleEntries.length - 1) {
			activeMapPlace = visibleEntries[activeMapIndex + 1];
		}
	}}
	onInspectFeastDate={(dateKey) => {
		activeMapPlace = null;
		inspectFeastDate(dateKey);
	}}
/>

<style>
	.split-layout {
		display: grid;
		grid-template-columns: minmax(260px, 340px) minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
	}

	.split-layout.wide-left {
		grid-template-columns: minmax(320px, 410px) minmax(0, 1fr);
	}

	.left-col {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.view-switch {
		display: inline-flex;
		align-self: flex-start;
		background: #f3efe6;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: 6px;
		padding: 2px;
		gap: 2px;
	}

	.switch-btn {
		padding: 0.24rem 0.65rem;
		font-size: 0.78rem;
		font-weight: 600;
		border: none;
		border-radius: 4px;
		background: transparent;
		color: var(--text-muted, #6b655c);
		cursor: pointer;
	}

	.switch-btn.active {
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
	}

	.entry-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem;
		width: 100%;
	}

	.role-tag {
		font-size: 0.66rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		padding: 0.06rem 0.35rem;
		border-radius: 4px;
		background: #fdf6e7;
		border: 1px solid #e7d49c;
		color: #785a14;
		flex-shrink: 0;
	}

	.role-tag.follower {
		background: #f3f7f5;
		border-color: #bfd7cd;
		color: #1e6b52;
	}

	.role-tag.overview {
		background: #f3efe6;
		border-color: #d6cfc2;
		color: #1c1917;
	}

	.list-pane {
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: var(--radius-md, 8px);
		padding: 0.45rem;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		max-height: calc(100vh - 180px);
		overflow-y: auto;
	}

	.entry-row {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		width: 100%;
		padding: 0.55rem 0.65rem;
		background: transparent;
		border: none;
		border-radius: 6px;
		cursor: pointer;
		text-align: left;
		color: var(--text-primary, #1c1917);
	}

	.entry-row:hover {
		background: #f7f5f0;
	}

	.entry-row.active {
		background: #f2ede2;
	}

	.entry-title-en {
		font-size: 0.9rem;
		font-weight: 600;
		line-height: 1.35;
	}

	.entry-title-bn {
		font-size: 0.8rem;
		line-height: 1.4;
		color: var(--text-muted, #6b655c);
	}

	.reader-pane {
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: var(--radius-md, 8px);
		overflow: hidden;
	}

	.reader-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.9rem 1.15rem;
		border-bottom: 1px solid var(--border-subtle, #e5e0d5);
		background: #fcfaf5;
	}

	.reader-kicker {
		font-size: 0.72rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--text-muted, #6b655c);
		margin-bottom: 0.2rem;
	}

	.reader-title {
		margin: 0;
		font-size: 1.2rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.reader-title-bn {
		margin: 0.2rem 0 0;
		font-size: 0.96rem;
		line-height: 1.55;
		color: var(--text-muted, #6b655c);
	}

	.reader-actions {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		flex-shrink: 0;
	}

	.lang-toggle {
		display: inline-flex;
		padding: 2px;
		background: #f3efe6;
		border: 1px solid var(--border-subtle, #e2dccf);
		border-radius: 6px;
		gap: 2px;
	}

	.lang-btn {
		border: none;
		background: transparent;
		padding: 0.2rem 0.55rem;
		font-size: 0.76rem;
		font-weight: 500;
		color: var(--text-muted, #5f5952);
		border-radius: 4px;
		cursor: pointer;
		white-space: nowrap;
	}

	.lang-btn:hover {
		color: var(--text-primary, #1c1917);
	}

	.lang-btn.active {
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		font-weight: 600;
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
	}

	.markdown-body.prayer-bn :global(p),
	.markdown-body.prayer-bn :global(li) {
		font-size: 1.05rem;
		line-height: 1.9;
	}

	.markdown-body.prayer-en :global(p),
	.markdown-body.prayer-en :global(li) {
		font-size: 0.98rem;
		line-height: 1.75;
	}

	.inspect-btn {
		padding: 0.38rem 0.7rem;
		font-size: 0.78rem;
		font-weight: 600;
		border-radius: 6px;
		cursor: pointer;
		white-space: nowrap;
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #d6cfc2);
		color: var(--text-primary, #1c1917);
	}

	.inspect-btn:hover {
		background: #f7f5f0;
	}

	.reader-body {
		padding: 1.1rem 1.25rem;
	}

	.overview-body {
		display: flex;
		flex-direction: column;
		gap: 1.4rem;
	}

	.section-heading {
		margin: 0 0 0.65rem;
		font-size: 1rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.section-heading-bn {
		font-size: 0.84rem;
		font-weight: 500;
		color: var(--text-muted, #6b655c);
	}

	.journey-table-wrap {
		overflow-x: auto;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: 7px;
	}

	.journey-table {
		width: 100%;
		min-width: 600px;
		table-layout: fixed;
		border-collapse: collapse;
		font-size: 0.82rem;
		text-align: left;
	}

	.journey-table th:nth-child(1) {
		width: 21%;
	}

	.journey-table th:nth-child(2) {
		width: 23%;
	}

	.journey-table th:nth-child(3) {
		width: 28%;
	}

	.journey-table th:nth-child(4) {
		width: 28%;
	}

	.journey-table th {
		background: #f7f5f0;
		color: var(--text-muted, #57534e);
		font-weight: 700;
		font-size: 0.74rem;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		padding: 0.55rem 0.65rem;
		border-bottom: 1px solid var(--border-subtle, #e5e0d5);
	}

	.journey-table td {
		padding: 0.55rem 0.65rem;
		border-bottom: 1px solid var(--border-subtle, #ece7dc);
		vertical-align: top;
		line-height: 1.45;
		color: var(--text-primary, #292524);
	}

	.journey-row {
		cursor: pointer;
	}

	.journey-row:hover {
		background: #fcfaf5;
	}

	.journey-row:last-child td {
		border-bottom: none;
	}

	.cell-name {
		display: flex;
		flex-direction: column;
	}

	.j-name-en {
		font-weight: 600;
		color: var(--text-primary, #1c1917);
	}

	.j-name-bn {
		font-size: 0.75rem;
		color: var(--text-muted, #6b655c);
	}

	.j-en {
		color: var(--text-primary, #292524);
	}

	.j-bn {
		margin-top: 0.15rem;
		font-size: 0.76rem;
		line-height: 1.45;
		color: var(--text-muted, #6b655c);
	}

	.markdown-body :global(h1) {
		margin: 1.1rem 0 0.5rem;
		font-size: 1.15rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.markdown-body :global(h2) {
		margin: 1.15rem 0 0.45rem;
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		padding-bottom: 0.25rem;
		border-bottom: 1px solid var(--border-subtle, #ece7dc);
	}

	.markdown-body :global(h3) {
		margin: 0.9rem 0 0.35rem;
		font-size: 0.95rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.markdown-body :global(h1:first-child),
	.markdown-body :global(h2:first-child),
	.markdown-body :global(h3:first-child) {
		margin-top: 0;
	}

	.markdown-body :global(p),
	.markdown-body :global(li) {
		font-size: 0.95rem;
		line-height: 1.7;
		color: var(--text-primary, #292524);
	}

	.markdown-body :global(ul),
	.markdown-body :global(ol) {
		padding-left: 1.25rem;
		margin: 0.4rem 0;
	}

	.markdown-body :global(hr) {
		border: none;
		border-top: 1px solid var(--border-subtle, #e5e0d5);
		margin: 1rem 0;
	}

	.reader-empty {
		padding: 2.5rem 1.5rem;
		text-align: center;
		font-size: 0.88rem;
		color: var(--text-muted, #6b655c);
	}

	.prayer-source {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.9rem;
		margin-top: 1.1rem;
		padding-top: 0.65rem;
		border-top: 1px solid var(--border-subtle, #ece7dc);
		font-size: 0.74rem;
		color: var(--text-muted, #6b655c);
	}

	.source-status {
		font-style: italic;
	}

	@media (max-width: 900px) {
		.split-layout,
		.split-layout.wide-left {
			grid-template-columns: 1fr;
		}

		.list-pane {
			max-height: 280px;
		}
	}
</style>
