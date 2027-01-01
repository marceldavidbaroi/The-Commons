<script lang="ts">
	import { getLiturgicalDay } from '$lib/liturgical/engine';
	import { FIXED_EVENTS } from '$lib/liturgical/data/fixed-events';
	import { LECTIONARY } from '$lib/liturgical/data/lectionary';
	import { SEASONS, VESTMENT_COLOR_HEX } from '$lib/liturgical/data/seasons';
	import {
		RANK_LABELS,
		formatCitationBangla,
		formatDisplayDate,
		getLocalTodayIso
	} from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';

	interface Props {
		dateIso?: string;
		onSelectDay: (day: LiturgicalDay) => void;
	}

	let { dateIso, onSelectDay }: Props = $props();

	const todayDay = $derived(
		getLiturgicalDay(dateIso ?? getLocalTodayIso(), {
			fixedEvents: FIXED_EVENTS,
			lectionary: LECTIONARY
		})
	);

	const seasonMeta = $derived(SEASONS[todayDay.season]);
	const accentHex = $derived(VESTMENT_COLOR_HEX[todayDay.celebration.color]);
	const rankInfo = $derived(RANK_LABELS[todayDay.celebration.rank]);
</script>

<div
	class="lit-widget"
	style="--vestment-accent: {accentHex};"
	role="button"
	tabindex="0"
	onclick={() => onSelectDay(todayDay)}
	onkeydown={(e) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			onSelectDay(todayDay);
		}
	}}
>
	<div class="lit-top-row">
		<div class="lit-date-context">
			<span class="lit-date">{formatDisplayDate(todayDay.date)}</span>
			<span class="lit-sep">&middot;</span>
			<span class="lit-season">
				{seasonMeta.name_en}
				{#if todayDay.seasonWeek > 0}
					&middot; Wk {todayDay.seasonWeek}
				{/if}
			</span>
			<span class="lit-season-bn" lang="bn">{seasonMeta.name_bn}</span>
		</div>
		<span class="lit-cycle-tag">
			Year {todayDay.sundayCycle} &bull; Cycle {todayDay.weekdayCycle}
		</span>
	</div>

	<div class="lit-main-row">
		<div class="lit-title-block">
			<h2 class="lit-title">{todayDay.celebration.title_en}</h2>
			<p class="lit-title-bn" lang="bn">{todayDay.celebration.title_bn}</p>
		</div>
		<span class="lit-rank-pill" style="border-color: {accentHex}; color: {accentHex};">
			{rankInfo.label}
		</span>
	</div>

	<div class="lit-meta-row">
		<div class="lit-pills">
			<a
				href="/faith/bible-history?view=basics&entry=rosary-mysteries"
				class="lit-pill lit-pill-link"
				onclick={(e) => e.stopPropagation()}
			>
				Rosary: {todayDay.rosary.name_en}
				<span class="lit-pill-bn" lang="bn">({todayDay.rosary.name_bn})</span>
			</a>
			{#if todayDay.readings?.gospel}
				<span class="lit-pill lit-pill-gospel">
					Gospel: {todayDay.readings.gospel}
					<span class="lit-pill-bn" lang="bn">({formatCitationBangla(todayDay.readings.gospel)})</span>
				</span>
			{/if}
		</div>
		<a
			href="/faith/liturgical-year"
			class="lit-cal-link"
			onclick={(e) => e.stopPropagation()}
		>
			Open Calendar &rarr;
		</a>
	</div>
</div>

<style>
	.lit-widget {
		background-color: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-left: 4px solid var(--vestment-accent);
		border-radius: var(--radius-md, 8px);
		padding: 0.75rem 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		cursor: pointer;
		transition: border-color 0.15s ease, background-color 0.15s ease;
	}

	.lit-widget:hover {
		background-color: #fbf8f2;
	}

	.lit-widget:focus-visible {
		outline: 2px solid var(--vestment-accent);
		outline-offset: 2px;
	}

	.lit-top-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
		font-size: 0.75rem;
		color: var(--text-secondary, #6b655e);
	}

	.lit-date-context {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-wrap: wrap;
	}

	.lit-date {
		font-weight: 600;
		color: var(--text-primary, #1f1d1a);
	}

	.lit-season-bn {
		font-size: 0.75rem;
		opacity: 0.85;
	}

	.lit-cycle-tag {
		font-size: 0.7rem;
		font-weight: 500;
		padding: 0.1rem 0.45rem;
		border-radius: 9999px;
		background-color: #f3efe6;
		color: #57524b;
	}

	.lit-main-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.lit-title-block {
		min-width: 0;
	}

	.lit-title {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--text-primary, #1f1d1a);
		line-height: 1.3;
	}

	.lit-title-bn {
		margin: 0.125rem 0 0;
		font-size: 0.8125rem;
		color: var(--text-secondary, #5f5952);
		line-height: 1.5;
	}

	.lit-rank-pill {
		flex-shrink: 0;
		font-size: 0.6875rem;
		font-weight: 600;
		padding: 0.125rem 0.5rem;
		border-radius: 9999px;
		border: 1px solid;
		background-color: #fffdfa;
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	.lit-meta-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
		margin-top: 0.1rem;
	}

	.lit-pills {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
	}

	.lit-pill {
		font-size: 0.75rem;
		padding: 0.15rem 0.5rem;
		border-radius: 4px;
		background-color: #f5f2eb;
		color: #4a453e;
	}

	.lit-pill-link {
		text-decoration: none;
	}

	.lit-pill-link:hover {
		background-color: #ece7dc;
		text-decoration: underline;
	}

	.lit-pill-bn {
		opacity: 0.85;
	}

	.lit-pill-gospel {
		font-weight: 500;
		color: #2f2b26;
	}

	.lit-cal-link {
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--vestment-accent);
		text-decoration: none;
		white-space: nowrap;
	}

	.lit-cal-link:hover {
		text-decoration: underline;
	}
</style>
