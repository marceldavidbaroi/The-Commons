<script lang="ts">
	import type { LibraryEntry } from '$lib/liturgical/content';

	interface Props {
		entries: LibraryEntry[];
		selectedSlug: string | null;
		onSelect: (entry: LibraryEntry) => void;
	}

	let { entries, selectedSlug, onSelect }: Props = $props();

	interface MapStopCoords {
		x: number;
		y: number;
		short: string;
		labelSide: 'left' | 'right';
	}

	const STOP_COORDS: Record<string, MapStopCoords> = {
		'01-bethlehem': { x: 185, y: 318, short: '1. Bethlehem', labelSide: 'left' },
		'02-egypt': { x: 64, y: 382, short: '2. Egypt', labelSide: 'right' },
		'03-nazareth': { x: 188, y: 122, short: '3. Nazareth', labelSide: 'left' },
		'04-jordan-river': { x: 256, y: 266, short: '4. Jordan River', labelSide: 'right' },
		'05-cana': { x: 204, y: 100, short: '5. Cana', labelSide: 'left' },
		'06-capernaum': { x: 256, y: 84, short: '6. Capernaum', labelSide: 'right' },
		'07-caesarea-philippi': { x: 272, y: 36, short: '7. Caesarea Ph.', labelSide: 'right' },
		'08-samaria-jericho': { x: 212, y: 216, short: '8. Samaria / Jericho', labelSide: 'left' },
		'09-bethany': { x: 222, y: 288, short: '9. Bethany', labelSide: 'right' },
		'10-jerusalem': { x: 192, y: 282, short: '10. Jerusalem', labelSide: 'left' }
	};

	const stops = $derived(
		entries
			.map((entry, idx) => {
				const coords = STOP_COORDS[entry.slug] ?? {
					x: 180,
					y: 60 + idx * 32,
					short: entry.title_en,
					labelSide: 'right' as const
				};
				return { entry, num: idx + 1, ...coords };
			})
	);

	const routeSegments = $derived(
		stops.slice(0, -1).map((from, i) => ({
			from,
			to: stops[i + 1]
		}))
	);
</script>

<div class="map-card">
	<svg
		viewBox="0 0 420 420"
		class="map-svg"
		role="img"
		aria-label="Map of Jesus' journeys across the Holy Land and Egypt"
	>
		<defs>
			<marker
				id="route-arrow"
				viewBox="0 0 10 10"
				refX="7"
				refY="5"
				markerWidth="5"
				markerHeight="5"
				orient="auto-start-reverse"
			>
				<path d="M 0 1 L 10 5 L 0 9 z" fill="#9e2a2b" />
			</marker>
		</defs>

		<!-- Mediterranean Sea (West) -->
		<path d="M 0 0 L 118 0 Q 95 160 52 340 L 0 365 Z" fill="#eef4f7" stroke="#d5e2e8" />
		<text x="48" y="175" text-anchor="middle" class="geo-water" transform="rotate(-74, 48, 175)">
			MEDITERRANEAN SEA
		</text>

		<!-- Sea of Galilee -->
		<ellipse cx="262" cy="98" rx="14" ry="20" fill="#e2eff5" stroke="#b5cfdc" stroke-width="1.2" />
		<text x="284" y="114" class="geo-small">Sea of Galilee</text>

		<!-- Jordan River -->
		<path
			d="M 262 118 Q 254 200 258 292"
			fill="none"
			stroke="#b5cfdc"
			stroke-width="2"
		/>

		<!-- Dead Sea -->
		<ellipse cx="260" cy="332" rx="14" ry="38" fill="#e2eff5" stroke="#b5cfdc" stroke-width="1.2" />
		<text x="282" y="336" class="geo-small">Dead Sea</text>

		<!-- Region Labels -->
		<text x="148" y="72" class="geo-region">GALILEE</text>
		<text x="150" y="192" class="geo-region">SAMARIA</text>
		<text x="135" y="264" class="geo-region">JUDEA</text>
		<text x="18" y="405" class="geo-region">SINAI &rarr; EGYPT</text>

		<!-- Route Arrows (1 -> 2 -> ... -> 10) -->
		{#each routeSegments as seg (`${seg.from.entry.slug}-${seg.to.entry.slug}`)}
			<line
				x1={seg.from.x}
				y1={seg.from.y}
				x2={seg.to.x}
				y2={seg.to.y}
				stroke="#c97a7b"
				stroke-width="1.35"
				stroke-dasharray="4 3"
				marker-end="url(#route-arrow)"
			/>
		{/each}

		<!-- Numbered Journey Stops -->
		{#each stops as stop (stop.entry.slug)}
			{@const isSelected = selectedSlug === stop.entry.slug}
			{@const labelX = stop.labelSide === 'left' ? stop.x - 14 : stop.x + 14}
			{@const anchor = stop.labelSide === 'left' ? 'end' : 'start'}
			<g
				class="stop-node"
				role="button"
				tabindex="0"
				aria-label="{stop.entry.title_en} — {stop.entry.modern_name ?? ''}"
				onclick={() => onSelect(stop.entry)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						onSelect(stop.entry);
					}
				}}
			>
				<circle
					cx={stop.x}
					cy={stop.y}
					r="10.5"
					fill={isSelected ? '#9e2a2b' : '#fffdfa'}
					stroke={isSelected ? '#9e2a2b' : '#1c1917'}
					stroke-width={isSelected ? '2' : '1.4'}
				/>
				<text
					x={stop.x}
					y={stop.y + 3.2}
					text-anchor="middle"
					class="stop-num"
					class:selected={isSelected}
				>
					{stop.num}
				</text>
				<text x={labelX} y={stop.y + 1} text-anchor={anchor} class="stop-label">
					{stop.short}
				</text>
				{#if stop.entry.period}
					<text x={labelX} y={stop.y + 10} text-anchor={anchor} class="stop-period">
						{stop.entry.period}
					</text>
				{/if}
			</g>
		{/each}
	</svg>
</div>

<style>
	.map-card {
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: var(--radius-md, 8px);
		padding: 0.65rem;
		display: flex;
		justify-content: center;
	}

	.map-svg {
		width: 100%;
		max-width: 560px;
		height: auto;
		display: block;
		user-select: none;
	}

	.geo-water {
		font-size: 8.5px;
		font-weight: 700;
		letter-spacing: 0.12em;
		fill: #7295a6;
	}

	.geo-small {
		font-size: 7.5px;
		fill: #648494;
	}

	.geo-region {
		font-size: 8.5px;
		font-weight: 700;
		letter-spacing: 0.08em;
		fill: #b5aa97;
	}

	.stop-node {
		cursor: pointer;
		outline: none;
	}

	.stop-node:hover circle {
		stroke: #9e2a2b;
		stroke-width: 2;
	}

	.stop-num {
		font-size: 8.5px;
		font-weight: 700;
		fill: #1c1917;
		pointer-events: none;
	}

	.stop-num.selected {
		fill: #fffdfa;
	}

	.stop-label {
		font-size: 8.5px;
		font-weight: 600;
		fill: #1c1917;
	}

	.stop-period {
		font-size: 6.8px;
		font-weight: 500;
		fill: #78716c;
	}
</style>
