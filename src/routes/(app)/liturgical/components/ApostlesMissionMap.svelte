<script lang="ts">
	import type { LibraryEntry } from '$lib/liturgical/content';

	interface Props {
		entries: LibraryEntry[];
		selectedSlug: string | null;
		onSelect: (entry: LibraryEntry) => void;
	}

	let { entries, selectedSlug, onSelect }: Props = $props();

	const ORIGIN = { x: 245, y: 248 };

	interface MissionPin {
		x: number;
		y: number;
		short: string;
		anchor: 'start' | 'end' | 'middle';
		dx: number;
		dy: number;
	}

	const MISSION_PINS: Record<string, MissionPin> = {
		'apostles-05-james-greater': {
			x: 42,
			y: 120,
			short: '5. James (Spain)',
			anchor: 'start',
			dx: 0,
			dy: -16
		},
		'apostles-02-peter': {
			x: 112,
			y: 114,
			short: '2. Peter (Rome)',
			anchor: 'middle',
			dx: 0,
			dy: -16
		},
		'apostles-01-andrew': {
			x: 162,
			y: 152,
			short: '1. Andrew (Greece)',
			anchor: 'end',
			dx: -12,
			dy: 2
		},
		'apostles-06-john': {
			x: 192,
			y: 180,
			short: '6. John (Ephesus)',
			anchor: 'end',
			dx: -12,
			dy: 2
		},
		'apostles-03-philip': {
			x: 224,
			y: 156,
			short: '3. Philip (Phrygia)',
			anchor: 'middle',
			dx: 0,
			dy: -16
		},
		'apostles-12-matthias': {
			x: 274,
			y: 112,
			short: '12. Matthias (Georgia)',
			anchor: 'middle',
			dx: 0,
			dy: -16
		},
		'apostles-04-bartholomew': {
			x: 312,
			y: 146,
			short: '4. Bartholomew (Armenia)',
			anchor: 'start',
			dx: 12,
			dy: -2
		},
		'apostles-10-jude': {
			x: 344,
			y: 188,
			short: '10. Jude (Persia)',
			anchor: 'start',
			dx: 12,
			dy: -2
		},
		'apostles-11-simon-zealot': {
			x: 326,
			y: 236,
			short: '11. Simon (Egypt/Persia)',
			anchor: 'start',
			dx: 12,
			dy: 2
		},
		'apostles-08-thomas': {
			x: 422,
			y: 312,
			short: '8. Thomas (India)',
			anchor: 'end',
			dx: -12,
			dy: 2
		},
		'apostles-09-james-lesser': {
			x: 245,
			y: 278,
			short: '9. James L. (Jerusalem)',
			anchor: 'middle',
			dx: 0,
			dy: 20
		},
		'apostles-07-matthew': {
			x: 208,
			y: 356,
			short: '7. Matthew (Ethiopia)',
			anchor: 'end',
			dx: -12,
			dy: 2
		}
	};

	const pins = $derived(
		entries.map((entry, idx) => {
			const pos = MISSION_PINS[entry.slug] ?? {
				x: 100 + idx * 24,
				y: 200,
				short: entry.title_en,
				anchor: 'start' as const,
				dx: 12,
				dy: 0
			};
			return { entry, num: idx + 1, ...pos };
		})
	);
</script>

<div class="map-card">
	<svg
		viewBox="0 0 480 400"
		class="map-svg"
		role="img"
		aria-label="Mission map of the Twelve Apostles from Jerusalem to Spain, Rome, Armenia, Persia, Ethiopia, and India"
	>
		<defs>
			<marker
				id="apostle-arrow"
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

		<!-- Subtle Sea & Geography Backdrop -->
		<rect x="0" y="0" width="480" height="400" fill="#fffdfa" />
		<!-- Mediterranean Sea -->
		<path
			d="M 24 176 Q 90 140 168 188 Q 210 212 232 246 L 142 260 Q 70 250 24 218 Z"
			fill="#eef4f7"
			stroke="#d5e2e8"
		/>
		<!-- Black Sea -->
		<ellipse cx="236" cy="96" rx="44" ry="20" fill="#eef4f7" stroke="#d5e2e8" />
		<!-- Arabian Sea / Indian Ocean -->
		<path
			d="M 300 330 Q 370 305 460 338 L 480 400 L 290 400 Z"
			fill="#eef4f7"
			stroke="#d5e2e8"
		/>

		<!-- Region Labels -->
		<text x="42" y="156" class="geo-region">HISPANIA</text>
		<text x="112" y="142" class="geo-region">ITALIA</text>
		<text x="236" y="100" text-anchor="middle" class="geo-water">BLACK SEA</text>
		<text x="118" y="220" text-anchor="middle" class="geo-water">MEDITERRANEAN</text>
		<text x="220" y="198" class="geo-region">ASIA MINOR</text>
		<text x="342" y="164" class="geo-region">PERSIA</text>
		<text x="182" y="294" class="geo-region">EGYPT</text>
		<text x="186" y="382" class="geo-region">ETHIOPIA</text>
		<text x="424" y="284" text-anchor="middle" class="geo-region">INDIA</text>

		<!-- Radial Mission Lines from Jerusalem -->
		{#each pins as pin (pin.entry.slug)}
			<line
				x1={ORIGIN.x}
				y1={ORIGIN.y}
				x2={pin.x}
				y2={pin.y}
				stroke={selectedSlug === pin.entry.slug ? '#9e2a2b' : '#d5a8a8'}
				stroke-width={selectedSlug === pin.entry.slug ? '1.8' : '1.15'}
				stroke-dasharray="4 3"
				marker-end="url(#apostle-arrow)"
			/>
		{/each}

		<!-- Origin Hub: Jerusalem -->
		<g class="origin-hub">
			<circle cx={ORIGIN.x} cy={ORIGIN.y} r="13" fill="#fcf6e3" stroke="#d4af37" stroke-width="2" />
			<text x={ORIGIN.x} y={ORIGIN.y - 16} text-anchor="middle" class="origin-label">
				JERUSALEM (AD 30)
			</text>
		</g>

		<!-- Apostle Destination Pins -->
		{#each pins as pin (pin.entry.slug)}
			{@const isSelected = selectedSlug === pin.entry.slug}
			<g
				class="pin-node"
				role="button"
				tabindex="0"
				aria-label="{pin.entry.title_en} — {pin.entry.period ?? ''}"
				onclick={() => onSelect(pin.entry)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						onSelect(pin.entry);
					}
				}}
			>
				<circle
					cx={pin.x}
					cy={pin.y}
					r="9.5"
					fill={isSelected ? '#9e2a2b' : '#fffdfa'}
					stroke={isSelected ? '#9e2a2b' : '#1c1917'}
					stroke-width={isSelected ? '2' : '1.35'}
				/>
				<text
					x={pin.x}
					y={pin.y + 3}
					text-anchor="middle"
					class="pin-num"
					class:selected={isSelected}
				>
					{pin.num}
				</text>
				<text x={pin.x + pin.dx} y={pin.y + pin.dy} text-anchor={pin.anchor} class="pin-label">
					{pin.short}
				</text>
				{#if pin.entry.period}
					<text
						x={pin.x + pin.dx}
						y={pin.y + pin.dy + 9}
						text-anchor={pin.anchor}
						class="pin-period"
					>
						{pin.entry.period}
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
		max-width: 680px;
		height: auto;
		display: block;
		user-select: none;
	}

	.geo-water {
		font-size: 7.5px;
		font-weight: 700;
		letter-spacing: 0.08em;
		fill: #7295a6;
	}

	.geo-region {
		font-size: 8px;
		font-weight: 700;
		letter-spacing: 0.08em;
		fill: #b5aa97;
	}

	.origin-label {
		font-size: 7.8px;
		font-weight: 800;
		letter-spacing: 0.04em;
		fill: #785a14;
	}

	.pin-node {
		cursor: pointer;
		outline: none;
	}

	.pin-node:hover circle {
		stroke: #9e2a2b;
		stroke-width: 2;
	}

	.pin-num {
		font-size: 8px;
		font-weight: 700;
		fill: #1c1917;
		pointer-events: none;
	}

	.pin-num.selected {
		fill: #fffdfa;
	}

	.pin-label {
		font-size: 7.8px;
		font-weight: 600;
		fill: #1c1917;
	}

	.pin-period {
		font-size: 6.4px;
		font-weight: 500;
		fill: #78716c;
	}
</style>
