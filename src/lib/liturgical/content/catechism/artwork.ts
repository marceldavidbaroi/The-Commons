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

const SOFT_SKETCH_BASE =
	'Soft, airy fine-line pencil and delicate sepia-grey ink architectural and still-life sketch on a completely flat, seamless pure off-white cream background (#faf8f5) with clean negative space around the edges so the illustration blends invisibly into a calm modern UI card. Subtle translucent jewel-toned watercolor accents echoing cathedral stained glass (cobalt blue, honey amber, ruby red, emerald green) cast gentle soft colored light highlights without darkening the drawing. High-key brightness, low contrast, delicate wispy linework, tasteful reverent Catholic sacred art aesthetic. Subject comfortably fills about 72% of the frame, centered for strict 4:3 horizontal landscape framing. No dark shadows, no heavy black cross-hatching, no torn paper border, no rectangular frame, no neon colors, no thick oil paint, no text, no letters, no watermark.';

export const STAGE_ARTWORK: Record<CatechismStageId, StageArtworkMeta> = {
	orientation: {
		stageId: 'orientation',
		label: 'Orientation',
		imageUrl: '/images/catechism/orientation.webp',
		accent: '#6b5b45',
		tint: '#f2ece1',
		filename: 'orientation.webp',
		prompt: `Delicate sketched Catholic still life: an open leather-bound antique book resting gently on a softly draped embroidered white linen cloth beside a small antique brass compass and a simple carved wooden cross, subtly illuminated behind by a faint soft circular halo of warm honey-amber, muted sand, and pale slate-blue watercolor wash. No window frame, no stone arch, no walls. ${SOFT_SKETCH_BASE}`
	},
	believe: {
		stageId: 'believe',
		label: 'Believe',
		imageUrl: '/images/catechism/believe.webp',
		accent: '#2f4861',
		tint: '#e9eef2',
		filename: 'believe.webp',
		prompt: `Delicate sketched Catholic symbol of faith: a peaceful white dove gliding gently upward above a small antique brass tabletop cross and an open gilded Bible resting on a softly draped linen cloth, subtly illuminated behind by a faint soft circular halo of luminous sapphire blue, pale ivory, and warm amber-gold watercolor wash. No window frame, no stone arch, no walls. ${SOFT_SKETCH_BASE}`
	},
	worship: {
		stageId: 'worship',
		label: 'Worship',
		imageUrl: '/images/catechism/worship.webp',
		accent: '#7a3b3b',
		tint: '#f3eae8',
		filename: 'worship.webp',
		prompt: `Delicate sketched Catholic liturgical still life: an ornate chalice and paten resting on a draped altar cloth beside a hanging antique brass thurible (incense censer) with delicate curling wisps of soft incense smoke, subtly illuminated behind by a faint circular halo of glowing ruby red, royal burgundy, and warm honey-amber watercolor light. No window frame, no stone arch. ${SOFT_SKETCH_BASE}`
	},
	live: {
		stageId: 'live',
		label: 'Live',
		imageUrl: '/images/catechism/live.webp',
		accent: '#3e5c45',
		tint: '#ebf0ec',
		filename: 'live.webp',
		prompt: `Delicate sketched Catholic still life: an antique brass sanctuary lantern glowing softly beside a freshly cut leafy olive branch and two blooming white lilies resting on a softly draped linen cloth, subtly illuminated behind by a faint soft circular halo of translucent emerald green, muted teal, and warm golden amber watercolor wash. No window frame, no stone arch, no walls. ${SOFT_SKETCH_BASE}`
	},
	pray: {
		stageId: 'pray',
		label: 'Pray',
		imageUrl: '/images/catechism/pray.webp',
		accent: '#6e5227',
		tint: '#f3eee4',
		filename: 'pray.webp',
		prompt: `Delicate sketched Catholic prayer still life: a single slender lit beeswax taper candle in an antique brass holder beside gracefully draped wooden rosary beads and a small closed leather prayer book on a softly draped embroidered linen cloth, subtly illuminated behind by a faint soft circular halo of twilight sapphire blue, warm amber candlelight, and pale amethyst watercolor wash. No window frame, no stone arch, no walls. ${SOFT_SKETCH_BASE}`
	}
};

export const PART_TO_STAGE_ID: Record<1 | 2 | 3 | 4, CatechismStageId> = {
	1: 'believe',
	2: 'worship',
	3: 'live',
	4: 'pray'
};

export const COMPENDIUM_PART_ARTWORK: Record<1 | 2 | 3 | 4, StageArtworkMeta> = {
	1: {
		stageId: 'believe',
		label: 'Believe',
		imageUrl: '/images/catechism/l2-believe.webp',
		accent: '#2f4861',
		tint: '#e9eef2',
		filename: 'l2-believe.webp',
		prompt: `Delicate sketched carved oak church lectern holding an open thick antique Scripture book with fine trailing silk ribbon bookmarks and a subtle circular Chi-Rho emblem floating softly behind it. Subtle luminous sapphire blue, warm gold, and pale crimson watercolor accents. No window frame, no stone arch. ${SOFT_SKETCH_BASE}`
	},
	2: {
		stageId: 'worship',
		label: 'Worship',
		imageUrl: '/images/catechism/l2-worship.webp',
		accent: '#7a3b3b',
		tint: '#f3eae8',
		filename: 'l2-worship.webp',
		prompt: `Delicate sketched golden sunburst monstrance resting gracefully on a small folded white linen altar cloth with wheat stalks and grapevine sprigs laid gently at its base. Subtle radiant honey amber, soft ruby red, and warm ivory watercolor light radiating outward. No window frame, no stone arch. ${SOFT_SKETCH_BASE}`
	},
	3: {
		stageId: 'live',
		label: 'Live',
		imageUrl: '/images/catechism/l2-live.webp',
		accent: '#3e5c45',
		tint: '#ebf0ec',
		filename: 'l2-live.webp',
		prompt: `Delicate sketched quiet stone courtyard well framed by leafy olive branches, gentle climbing vines, and a simple small wooden pitcher resting on the curved stone rim. Subtle translucent emerald green, soft sky blue, and warm sunlit gold watercolor accents. No window frame, no stone arch. ${SOFT_SKETCH_BASE}`
	},
	4: {
		stageId: 'pray',
		label: 'Pray',
		imageUrl: '/images/catechism/l2-pray.webp',
		accent: '#6e5227',
		tint: '#f3eee4',
		filename: 'l2-pray.webp',
		prompt: `Delicate sketched prayer table vignette: two slender lit beeswax candles in simple antique brass holders beside gracefully draped wooden rosary beads and a small closed leather prayer book with a subtle brass cross bookmark. Soft twilight sapphire, warm amber candle glow, and pale amethyst watercolor washes. No window frame, no stone arch. ${SOFT_SKETCH_BASE}`
	}
};

export function stripInlineMarkdown(text: string): string {
	return text
		.replace(/\*\*(.+?)\*\*/g, '$1')
		.replace(/\*(.+?)\*/g, '$1')
		.replace(/`([^`]+)`/g, '$1')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.trim();
}
