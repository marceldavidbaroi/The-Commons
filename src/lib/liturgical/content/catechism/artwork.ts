import type { CatechismStageId } from './stages';

export interface StageArtworkMeta {
	stageId: CatechismStageId;
	label: string;
	imageUrl: string | null;
	accent: string;
	tint: string;
	filename: string;
	prompt: string;
}

const SHARED_STYLE =
	'Contrast between a soft, airy fine-line pencil and delicate sepia-grey ink stone sketch and a luminous, sunlit jewel-toned cathedral stained-glass window. Seamless, completely flat warm cream background (#f8f5ee) with generous clean negative space around the edges so the illustration blends effortlessly into a calm modern UI card. The carved stone arch, columns, and objects remain light, delicate, and low-contrast in soft warm-grey watercolor wash, while the backlit stained-glass panes glow warmly with vibrant, authentic church glass color and cast soft dappled pools of colored light across the pale stone windowsill. Subject comfortably fills about 65% of the frame, centered for strict 4:3 horizontal landscape framing. No dark shadows, no heavy black cross-hatching, no torn paper border, no rectangular frame, no neon colors, no thick oil paint, no text, no letters, no watermark.';

export const STAGE_ARTWORK: Record<CatechismStageId, StageArtworkMeta> = {
	orientation: {
		stageId: 'orientation',
		label: 'Orientation',
		imageUrl: null,
		accent: '#6b5b45',
		tint: '#f2ece1',
		filename: 'orientation.webp',
		prompt: `Delicate sketched Gothic church alcove framing a carved tracery stained-glass window with a quatrefoil rosette and a leaded medallion showing a compass-star cross and winding path motif. The stained-glass panes glow with vibrant sunlit cobalt blue, warm honey amber, deep ruby red, and emerald accents, casting gentle pools of jewel-toned light onto the pale stone sill where a closed leather book and small wooden cross rest beside carved floral stone molding. ${SHARED_STYLE}`
	},
	believe: {
		stageId: 'believe',
		label: 'Believe',
		imageUrl: null,
		accent: '#2f4861',
		tint: '#e9eef2',
		filename: 'believe.webp',
		prompt: `Delicate sketched soaring Romanesque stone arch framing a circular stained-glass rose window with intricate Gothic petal tracery, centered with a white sacred dove and golden descending rays. The backlit stained glass glows richly with cathedral sapphire blue, radiant amber gold, deep crimson, and luminous ivory panes, casting soft colored light onto fluted pale stone columns and a carved trefoil ledge below. ${SHARED_STYLE}`
	},
	worship: {
		stageId: 'worship',
		label: 'Worship',
		imageUrl: null,
		accent: '#7a3b3b',
		tint: '#f3eae8',
		filename: 'worship.webp',
		prompt: `Delicate sketched sanctuary niche with pointed Gothic arches and tall twin lancet stained-glass windows featuring leaded wheat stalks, grapevine tracery, and a central chalice medallion. The backlit glass glows richly with vibrant cathedral ruby red, royal burgundy, warm golden amber, and sapphire accents, casting soft pools of ruby and gold light across a simple chalice, paten, and slender beeswax altar candle on the pale stone ledge. ${SHARED_STYLE}`
	},
	live: {
		stageId: 'live',
		label: 'Live',
		imageUrl: null,
		accent: '#3e5c45',
		tint: '#ebf0ec',
		filename: 'live.webp',
		prompt: `Delicate sketched carved stone cloister arch with trefoil tracery framing leaded lancet stained-glass windows adorned with olive branches, lily blossoms, and a central cross emblem. The backlit glass glows richly with vibrant emerald green, deep teal-blue, warm sunlit gold, and soft ruby accents, casting gentle dappled green and amber light across a quiet pale stone threshold and delicate olive sprig. ${SHARED_STYLE}`
	},
	pray: {
		stageId: 'pray',
		label: 'Pray',
		imageUrl: null,
		accent: '#6e5227',
		tint: '#f3eee4',
		filename: 'pray.webp',
		prompt: `Delicate sketched serene side-chapel alcove with an ornate pointed Gothic arch and stained-glass window featuring a radiant golden star, midnight sky clouds, and floral tracery. The backlit glass glows richly with luminous twilight sapphire blue, glowing amber gold, deep amethyst, and warm crimson accents, casting gentle stained-glass light onto draped wooden rosary beads and a single slender lit candle on the pale carved stone sill. ${SHARED_STYLE}`
	}
};

export const PART_TO_STAGE_ID: Record<1 | 2 | 3 | 4, CatechismStageId> = {
	1: 'believe',
	2: 'worship',
	3: 'live',
	4: 'pray'
};

export function stripInlineMarkdown(text: string): string {
	return text
		.replace(/\*\*(.+?)\*\*/g, '$1')
		.replace(/\*(.+?)\*/g, '$1')
		.replace(/`([^`]+)`/g, '$1')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.trim();
}
