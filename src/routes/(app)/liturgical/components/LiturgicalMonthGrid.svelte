<script lang="ts">
	import { getLiturgicalMonth } from '$lib/liturgical/engine';
	import { FIXED_EVENTS } from '$lib/liturgical/data/fixed-events';
	import { LECTIONARY } from '$lib/liturgical/data/lectionary';
	import { VESTMENT_COLOR_HEX } from '$lib/liturgical/data/seasons';
	import { RANK_LABELS, getLocalTodayIso } from '$lib/liturgical/utils';
	import type { LiturgicalDay } from '$lib/liturgical/types';

	interface Props {
		year: number;
		month: number;
		selectedDate?: string | null;
		onSelectDay: (day: LiturgicalDay) => void;
	}

	let { year, month, selectedDate = null, onSelectDay }: Props = $props();

	const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
	const todayIso = getLocalTodayIso();

	const days = $derived(
		getLiturgicalMonth(year, month, {
			fixedEvents: FIXED_EVENTS,
			lectionary: LECTIONARY
		})
	);

	const leadingEmptyCount = $derived(days.length > 0 ? days[0].dayOfWeek : 0);
	const trailingEmptyCount = $derived((7 - ((leadingEmptyCount + days.length) % 7)) % 7);
</script>

<div class="month-grid-shell">
	<div class="weekday-header" role="row">
		{#each WEEKDAYS as wd}
			<div class="weekday-cell" role="columnheader">{wd}</div>
		{/each}
	</div>

	<div class="days-grid" role="grid" aria-label="Liturgical calendar month grid">
		{#each Array(leadingEmptyCount) as _}
			<div class="day-cell empty-cell" aria-hidden="true"></div>
		{/each}

		{#each days as day (day.date)}
			{@const accentHex = VESTMENT_COLOR_HEX[day.celebration.color]}
			{@const rankInfo = RANK_LABELS[day.celebration.rank]}
			{@const isToday = day.date === todayIso}
			{@const isSelected = day.date === selectedDate}
			{@const isMajor =
				day.celebration.rank === 'triduum' ||
				day.celebration.rank === 'solemnity' ||
				day.celebration.rank === 'feast' ||
				day.celebration.rank === 'privileged_sunday'}

			<button
				type="button"
				class="day-cell"
				class:is-today={isToday}
				class:is-selected={isSelected}
				class:is-sunday={day.dayOfWeek === 0}
				style="--vestment-color: {accentHex};"
				onclick={() => onSelectDay(day)}
			>
				<div class="cell-top">
					<span class="day-num" class:today-num={isToday}>{day.day}</span>
					<span
						class="rank-badge"
						class:rank-major={isMajor}
						style={isMajor ? `color: ${accentHex}; border-color: ${accentHex};` : ''}
						title={rankInfo.label}
					>
						{rankInfo.short}
					</span>
				</div>

				<div class="cell-body">
					<span class="celeb-title" class:celeb-major={isMajor}>
						{day.celebration.title_en}
					</span>
					{#if day.celebration.title_bn}
						<span class="celeb-bn" lang="bn">{day.celebration.title_bn}</span>
					{/if}
				</div>

				{#if day.displaced.length > 0}
					<div class="cell-footer" title={day.displaced.map((d) => d.title_en).join(', ')}>
						<span class="displaced-dot" aria-hidden="true"></span>
						<span class="displaced-text">
							+{day.displaced.length} {day.displaced[0].title_en}
						</span>
					</div>
				{/if}
			</button>
		{/each}

		{#each Array(trailingEmptyCount) as _}
			<div class="day-cell empty-cell" aria-hidden="true"></div>
		{/each}
	</div>
</div>

<style>
	.month-grid-shell {
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: var(--radius-md, 8px);
		overflow: hidden;
	}

	.weekday-header {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		background: #f7f5f0;
		border-bottom: 1px solid var(--border-subtle, #e5e0d5);
	}

	.weekday-cell {
		padding: 0.5rem 0.6rem;
		font-size: 0.8rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--text-muted, #6b655c);
		text-align: center;
		border-right: 1px solid var(--border-subtle, #e5e0d5);
	}

	.weekday-cell:last-child {
		border-right: none;
	}

	.days-grid {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
	}

	.day-cell {
		position: relative;
		min-height: 116px;
		padding: 0.55rem 0.65rem;
		background: #fffdfa;
		border: none;
		border-top: 3px solid var(--vestment-color, transparent);
		border-right: 1px solid var(--border-subtle, #e5e0d5);
		border-bottom: 1px solid var(--border-subtle, #e5e0d5);
		display: flex;
		flex-direction: column;
		align-items: stretch;
		justify-content: flex-start;
		gap: 0.32rem;
		text-align: left;
		cursor: pointer;
		transition: background-color 0.12s ease;
	}

	.day-cell:nth-child(7n) {
		border-right: none;
	}

	.day-cell:hover:not(.empty-cell) {
		background: #f7f5f0;
	}

	.day-cell.is-sunday:not(.empty-cell) {
		background: #fcfaf5;
	}

	.day-cell.is-sunday:hover:not(.empty-cell) {
		background: #f5f2ea;
	}

	.day-cell.empty-cell {
		background: #f9f7f3;
		border-top: 3px solid transparent;
		cursor: default;
	}

	.day-cell.is-today {
		outline: 1.5px solid var(--vestment-color, #1e6b52);
		outline-offset: -2px;
		background: #fbf9f3;
	}

	.day-cell.is-selected {
		background: #f3efe6;
	}

	.cell-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.25rem;
	}

	.day-num {
		font-size: 0.95rem;
		font-weight: 600;
		color: var(--text-primary, #1c1917);
		line-height: 1;
	}

	.today-num {
		color: var(--vestment-color, #1e6b52);
		font-weight: 700;
	}

	.rank-badge {
		font-size: 0.72rem;
		font-weight: 600;
		line-height: 1;
		padding: 0.15rem 0.35rem;
		border-radius: 3px;
		border: 1px solid var(--border-subtle, #e5e0d5);
		color: var(--text-muted, #6b655c);
		background: #fffdfa;
	}

	.rank-badge.rank-major {
		font-weight: 700;
	}

	.cell-body {
		display: flex;
		flex-direction: column;
		gap: 0.12rem;
		min-width: 0;
		flex: 1;
	}

	.celeb-title {
		font-size: 0.875rem;
		line-height: 1.35;
		color: var(--text-primary, #1c1917);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.celeb-title.celeb-major {
		font-weight: 600;
	}

	.celeb-bn {
		font-size: 0.8rem;
		line-height: 1.45;
		color: var(--text-muted, #6b655c);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.cell-footer {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		margin-top: auto;
		min-width: 0;
	}

	.displaced-dot {
		width: 5px;
		height: 5px;
		border-radius: 999px;
		background: var(--text-muted, #8a8275);
		flex-shrink: 0;
	}

	.displaced-text {
		font-size: 0.74rem;
		color: var(--text-muted, #6b655c);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	@media (max-width: 768px) {
		.day-cell {
			min-height: 76px;
			padding: 0.35rem;
		}

		.celeb-bn,
		.cell-footer {
			display: none;
		}

		.celeb-title {
			font-size: 0.75rem;
		}
	}
</style>
