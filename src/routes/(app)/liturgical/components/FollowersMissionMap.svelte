<script lang="ts">
	import type { LibraryEntry } from '$lib/liturgical/content';

	interface Props {
		entries: LibraryEntry[];
		selectedSlug: string | null;
		onSelect: (entry: LibraryEntry) => void;
	}

	let { entries, selectedSlug, onSelect }: Props = $props();

	const ORIGIN = { x: 392, y: 268 };

	interface FollowerPin {
		x: number;
		y: number;
		short: string;
		anchor: 'start' | 'end' | 'middle';
		dx: number;
		dy: number;
	}

	const FOLLOWER_PINS: Record<string, FollowerPin> = {
		'followers-01-mary-magdalene': {
			x: 68,
			y: 92,
			short: '1. Magdalene (Provence)',
			anchor: 'start',
			dx: 12,
			dy: 0
		},
		'followers-05-paul': {
			x: 138,
			y: 124,
			short: '5. Paul (Rome)',
			anchor: 'middle',
			dx: 0,
			dy: -16
		},
		'followers-07-luke': {
			x: 226,
			y: 158,
			short: '7. Luke (Greece)',
			anchor: 'middle',
			dx: 0,
			dy: -16
		},
		'followers-08-timothy-titus': {
			x: 282,
			y: 204,
			short: '8. Tim & Titus (Ephesus/Crete)',
			anchor: 'end',
			dx: -12,
			dy: 2
		},
		'followers-03-barnabas': {
			x: 342,
			y: 184,
			short: '3. Barnabas (Cyprus)',
			anchor: 'start',
			dx: 12,
			dy: -2
		},
		'followers-02-martha-mary-lazarus': {
			x: 332,
			y: 224,
			short: '2. Bethany/Lazarus (Cyprus)',
			anchor: 'end',
			dx: -12,
			dy: 2
		},
		'followers-06-mark': {
			x: 292,
			y: 316,
			short: '6. Mark (Alexandria)',
			anchor: 'end',
			dx: -12,
			dy: 2
		},
		'followers-04-stephen': {
			x: 392,
			y: 304,
			short: '4. Stephen (Jerusalem)',
			anchor: 'middle',
			dx: 0,
			dy: 20
		}
	};

	const pins = $derived(
		entries.map((entry, idx) => {
			const pos = FOLLOWER_PINS[entry.slug] ?? {
				x: 120 + idx * 35,
				y: 180,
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
		viewBox="0 0 480 380"
		class="map-svg"
		role="img"
		aria-label="Mission map of early Christian followers across the Mediterranean"
	>
		<defs>
			<marker
				id="follower-arrow"
				viewBox="0 0 10 10"
				refX="7"
				refY="5"
				markerWidth="5"
				markerHeight="5"
				orient="auto-start-reverse"
			>
				<path d="M 0 1 L 10 5 L 0 9 z" fill="#1e6b52" />
			</marker>
		</defs>

		<!-- Mediterranean Sea Backdrop -->
		<rect x="0" y="0" width="480" height="380" fill="#fffdfa" />
		<path
			d="M 48 164 Q 140 130 246 184 Q 310 212 378 242 L 352 332 Q 190 326 48 250 Z"
			fill="#eef4f7"
			stroke="#d5e2e8"
		/>

		<!-- Region Labels -->
		<text x="64" y="68" class="geo-region">GALLIA (FRANCE)</text>
		<text x="138" y="152" text-anchor="middle" class="geo-region">ITALIA</text>
		<text x="226" y="186" text-anchor="middle" class="geo-region">GREECE</text>
		<text x="200" y="256" text-anchor="middle" class="geo-water">MEDITERRANEAN SEA</text>
		<text x="342" y="138" class="geo-region">ASIA MINOR</text>
		<text x="302" y="346" class="geo-region">EGYPT</text>

		<!-- Mission Lines from Jerusalem / Antioch -->
		{#each pins as pin (pin.entry.slug)}
			<line
				x1={ORIGIN.x}
				y1={ORIGIN.y}
				x2={pin.x}
				y2={pin.y}
				stroke={selectedSlug === pin.entry.slug ? '#1e6b52' : '#9cc2b5'}
				stroke-width={selectedSlug === pin.entry.slug ? '1.8' : '1.15'}
				stroke-dasharray="4 3"
				marker-end="url(#follower-arrow)"
			/>
		{/each}

		<!-- Origin Hub: Jerusalem / Antioch -->
		<g class="origin-hub">
			<circle cx={ORIGIN.x} cy={ORIGIN.y} r="13" fill="#f3f7f5" stroke="#1e6b52" stroke-width="2" />
			<text x={ORIGIN.x} y={ORIGIN.y - 16} text-anchor="middle" class="origin-label">
				JERUSALEM (AD 30)
			</text>
		</g>

		<!-- Follower Destination Pins -->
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
					fill={isSelected ? '#1e6b52' : '#fffdfa'}
					stroke={isSelected ? '#1e6b52' : '#1c1917'}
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
		letter-spacing: 0.1em;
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
		fill: #1e6b52;
	}

	.pin-node {
		cursor: pointer;
		outline: none;
	}

	.pin-node:hover circle {
		stroke: #1e6b52;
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
