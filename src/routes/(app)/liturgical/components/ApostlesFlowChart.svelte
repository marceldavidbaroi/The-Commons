<script lang="ts">
	import type { LibraryEntry } from '$lib/liturgical/content';

	interface Props {
		entries: LibraryEntry[];
		selectedSlug: string | null;
		onSelect: (entry: LibraryEntry) => void;
		variant?: 'compact' | 'full';
	}

	let { entries, selectedSlug, onSelect, variant = 'compact' }: Props = $props();

	const SHORT_LABELS: Record<string, string> = {
		'st-peter': 'Peter',
		'st-andrew': 'Andrew',
		'st-james-greater': 'James',
		'st-john': 'John',
		'st-philip': 'Philip',
		'st-bartholomew': 'Barthol.',
		'st-matthew': 'Matthew',
		'st-thomas': 'Thomas',
		'st-james-lesser': 'James (L)',
		'st-jude': 'Jude',
		'st-simon-zealot': 'Simon',
		'st-matthias': 'Matthias',
		'st-paul': 'Paul',
		'st-mary-magdalene': 'Magdalene',
		'st-stephen': 'Stephen',
		'st-barnabas': 'Barnabas',
		'st-mark': 'Mark',
		'st-luke': 'Luke',
		'sts-martha-mary-lazarus': 'Bethany',
		'sts-timothy-titus': 'Tim & Titus'
	};

	const CX = 210;
	const CY = 210;
	const INNER_R = 104;
	const OUTER_R = 172;

	interface PositionedNode {
		entry: LibraryEntry;
		x: number;
		y: number;
		label: string;
		ring: 'inner' | 'twelve' | 'follower';
	}

	const apostles = $derived(entries.filter((e) => e.role === 'apostle'));
	const followers = $derived(entries.filter((e) => e.role !== 'apostle'));

	const apostleNodes = $derived<PositionedNode[]>(
		apostles.map((entry, idx) => {
			const angle = -Math.PI / 2 + (idx / Math.max(apostles.length, 1)) * Math.PI * 2;
			return {
				entry,
				x: CX + INNER_R * Math.cos(angle),
				y: CY + INNER_R * Math.sin(angle),
				label: SHORT_LABELS[entry.slug] ?? entry.title_en.replace(/^Sts?\.\s+/, ''),
				ring: entry.circle === 'inner' ? 'inner' : 'twelve'
			};
		})
	);

	const followerNodes = $derived<PositionedNode[]>(
		followers.map((entry, idx) => {
			const angle = -Math.PI / 2 + Math.PI / 8 + (idx / Math.max(followers.length, 1)) * Math.PI * 2;
			return {
				entry,
				x: CX + OUTER_R * Math.cos(angle),
				y: CY + OUTER_R * Math.sin(angle),
				label: SHORT_LABELS[entry.slug] ?? entry.title_en.replace(/^Sts?\.\s+/, ''),
				ring: 'follower'
			};
		})
	);

	const allNodes = $derived([...apostleNodes, ...followerNodes]);
	const selectedEntry = $derived(entries.find((e) => e.slug === selectedSlug) ?? entries[0] ?? null);

	/** Quarter-circle directional arrow markers along the Twelve Apostles orbit. */
	const orbitArrows = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a) => {
		const ax = CX + INNER_R * Math.cos(a);
		const ay = CY + INNER_R * Math.sin(a);
		const deg = (a * 180) / Math.PI + 90;
		return { ax, ay, deg };
	});
</script>

<div class="flow-card" class:full={variant === 'full'}>
	<svg
		viewBox="0 0 420 420"
		class="flow-svg"
		role="img"
		aria-label="Circular flow chart of Christ, the Twelve Apostles, and early Followers"
	>
		<!-- Outer orbit (Followers & Evangelists) -->
		<circle
			cx={CX}
			cy={CY}
			r={OUTER_R}
			fill="none"
			stroke="#d6cfc2"
			stroke-width="1"
			stroke-dasharray="4 4"
		/>

		<!-- Inner orbit (The Twelve Apostles) -->
		<circle cx={CX} cy={CY} r={INNER_R} fill="none" stroke="#c8beab" stroke-width="1.25" />

		<!-- Clockwise flow arrowheads on the Apostles orbit -->
		{#each orbitArrows as arr (arr.deg)}
			<polygon
				points="-3,-3 4,0 -3,3"
				fill="#a89e8c"
				transform="translate({arr.ax}, {arr.ay}) rotate({arr.deg})"
			/>
		{/each}

		<!-- Radial mission flow lines from Christ to Apostles -->
		{#each apostleNodes as node (node.entry.slug)}
			<line
				x1={CX}
				y1={CY}
				x2={node.x}
				y2={node.y}
				stroke={selectedSlug === node.entry.slug ? '#9e2a2b' : '#e5dfd3'}
				stroke-width={selectedSlug === node.entry.slug ? '1.6' : '1'}
			/>
		{/each}

		<!-- Outward mission lines to Followers -->
		{#each followerNodes as node (node.entry.slug)}
			<line
				x1={CX}
				y1={CY}
				x2={node.x}
				y2={node.y}
				stroke={selectedSlug === node.entry.slug ? '#1e6b52' : '#ebe6db'}
				stroke-width={selectedSlug === node.entry.slug ? '1.4' : '0.85'}
				stroke-dasharray="3 3"
			/>
		{/each}

		<!-- Center Node: Christ -->
		<g class="center-node">
			<circle cx={CX} cy={CY} r="28" fill="#fcf6e3" stroke="#d4af37" stroke-width="2" />
			<text x={CX} y={CY - 2} text-anchor="middle" class="center-title">CHRIST</text>
			<text x={CX} y={CY + 11} text-anchor="middle" class="center-sub">যিশু খ্রিস্ট</text>
		</g>

		<!-- Apostle & Follower Nodes -->
		{#each allNodes as node (node.entry.slug)}
			{@const isSelected = selectedSlug === node.entry.slug}
			{@const isInner = node.ring === 'inner'}
			{@const isFollower = node.ring === 'follower'}
			{@const r = isFollower ? 17 : 18}
			<g
				class="chart-node"
				class:selected={isSelected}
				role="button"
				tabindex="0"
				aria-label="{node.entry.title_en} — {node.entry.subtitle ?? ''}"
				onclick={() => onSelect(node.entry)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						onSelect(node.entry);
					}
				}}
			>
				<circle
					cx={node.x}
					cy={node.y}
					{r}
					fill={isSelected
						? isFollower
							? '#1e6b52'
							: '#9e2a2b'
						: isInner
							? '#fdf6e7'
							: isFollower
								? '#f3f7f5'
								: '#fffdfa'}
					stroke={isSelected
						? isFollower
							? '#1e6b52'
							: '#9e2a2b'
						: isInner
							? '#d4af37'
							: isFollower
								? '#7fa899'
								: '#b8ae9c'}
					stroke-width={isSelected ? '2' : isInner ? '1.5' : '1.15'}
				/>
				<text
					x={node.x}
					y={node.y + 3}
					text-anchor="middle"
					class="node-label"
					class:selected-text={isSelected}
				>
					{node.label}
				</text>
			</g>
		{/each}
	</svg>

	<!-- Legend & Selected Quick Strip -->
	<div class="flow-footer">
		<div class="legend-row">
			<span class="legend-item">
				<span class="dot dot-inner"></span> Inner Circle (3)
			</span>
			<span class="legend-item">
				<span class="dot dot-twelve"></span> The Twelve (12)
			</span>
			<span class="legend-item">
				<span class="dot dot-follower"></span> Followers &amp; Evangelists (8)
			</span>
		</div>
		{#if selectedEntry?.region}
			<div class="route-pill">
				<span class="route-label">Mission:</span> {selectedEntry.region}
			</div>
		{/if}
	</div>
</div>

<style>
	.flow-card {
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: var(--radius-md, 8px);
		padding: 0.55rem;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.flow-card.full {
		border: none;
		padding: 0;
		align-items: center;
	}

	.flow-card.full .flow-svg {
		max-width: 600px;
	}

	.flow-card.full .flow-footer {
		width: 100%;
	}

	.flow-svg {
		width: 100%;
		height: auto;
		display: block;
		user-select: none;
	}

	.center-title {
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.06em;
		fill: #574516;
	}

	.center-sub {
		font-size: 8px;
		fill: #78642b;
	}

	.chart-node {
		cursor: pointer;
		outline: none;
	}

	.chart-node:hover circle {
		stroke-width: 2;
	}

	.node-label {
		font-size: 7.4px;
		font-weight: 600;
		fill: #1c1917;
		pointer-events: none;
	}

	.node-label.selected-text {
		fill: #fffdfa;
		font-weight: 700;
	}

	.flow-footer {
		border-top: 1px solid var(--border-subtle, #ece7dc);
		padding-top: 0.45rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.legend-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem;
		font-size: 0.72rem;
		color: var(--text-muted, #6b655c);
	}

	.legend-item {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 999px;
		border: 1.5px solid;
	}

	.dot-inner {
		background: #fdf6e7;
		border-color: #d4af37;
	}

	.dot-twelve {
		background: #fffdfa;
		border-color: #b8ae9c;
	}

	.dot-follower {
		background: #f3f7f5;
		border-color: #7fa899;
	}

	.route-pill {
		font-size: 0.75rem;
		color: var(--text-primary, #292524);
		background: #f7f5f0;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: 5px;
		padding: 0.25rem 0.5rem;
	}

	.route-label {
		font-weight: 600;
		color: var(--text-muted, #6b655c);
	}
</style>
