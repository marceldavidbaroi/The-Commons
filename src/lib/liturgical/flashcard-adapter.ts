import { flashcardsStore } from '$lib/state/flashcards.svelte';
import type { PrayerDoc } from './content';
import { SEASONS } from './data/seasons';
import { RANK_LABELS } from './utils';
import type { FixedEvent, LiturgicalDay, SeasonMeta } from './types';

export interface LiturgicalFlashcardPayload {
	front: string;
	back: string;
	tags: string[];
}

export const LITURGICAL_DECK_NAME = 'Liturgical Companion';

/**
 * Maps a LiturgicalDay (or its primary celebration) into a two-sided flashcard payload.
 */
export function buildDayFlashcardPayload(day: LiturgicalDay): LiturgicalFlashcardPayload {
	const rankLabel = RANK_LABELS[day.celebration.rank].label;
	const mmdd = day.date.slice(5);
	const front = `${day.celebration.title_en} (${mmdd} • ${rankLabel})`;

	const lines: string[] = [];
	if (day.celebration.title_bn) {
		lines.push(day.celebration.title_bn);
	}
	lines.push(`Vestment: ${day.celebration.color} • Season: ${SEASONS[day.season].name_en}`);
	if (day.celebration.one_liner_en) {
		lines.push(day.celebration.one_liner_en);
	}
	if (day.celebration.one_liner_bn) {
		lines.push(day.celebration.one_liner_bn);
	}

	return {
		front,
		back: lines.join('\n'),
		tags: ['liturgical', 'saint', day.celebration.rank, day.season]
	};
}

/**
 * Maps a FixedEvent into a two-sided flashcard payload.
 */
export function buildFixedEventFlashcardPayload(event: FixedEvent): LiturgicalFlashcardPayload {
	const rankLabel = RANK_LABELS[event.rank].label;
	const front = `${event.title_en} (${event.dateKey} • ${rankLabel})`;

	const lines: string[] = [];
	if (event.title_bn) {
		lines.push(event.title_bn);
	}
	lines.push(`Vestment: ${event.color}`);
	if (event.one_liner_en) {
		lines.push(event.one_liner_en);
	}
	if (event.one_liner_bn) {
		lines.push(event.one_liner_bn);
	}

	return {
		front,
		back: lines.join('\n'),
		tags: ['liturgical', 'saint', event.rank]
	};
}

/**
 * Maps a SeasonMeta into a two-sided flashcard payload.
 */
export function buildSeasonFlashcardPayload(season: SeasonMeta): LiturgicalFlashcardPayload {
	const front = `${season.name_en} (${season.color})`;
	const back = [season.name_bn, season.theme_en, season.theme_bn].filter(Boolean).join('\n');

	return {
		front,
		back,
		tags: ['liturgical', 'season', season.id]
	};
}

/**
 * Maps a bilingual PrayerDoc into a two-sided flashcard payload.
 */
export function buildPrayerFlashcardPayload(prayer: PrayerDoc): LiturgicalFlashcardPayload {
	const front = prayer.title_bn
		? `${prayer.title_en} (${prayer.title_bn})`
		: prayer.title_en;

	return {
		front,
		back: prayer.body.trim(),
		tags: ['liturgical', 'prayer', prayer.category]
	};
}

async function ensureLiturgicalDeckAndCardType() {
	await flashcardsStore.loadHubData();

	let deck = flashcardsStore.decks.find(
		(d) => d.name.trim().toLowerCase() === LITURGICAL_DECK_NAME.toLowerCase()
	);
	if (!deck) {
		deck = await flashcardsStore.createDeck({
			name: LITURGICAL_DECK_NAME,
			description: 'Catholic liturgical seasons, saints, and bilingual prayers.'
		});
	}

	let cardType =
		flashcardsStore.cardTypes.find((ct) => ct.is_default) ?? flashcardsStore.cardTypes[0];
	if (!cardType) {
		cardType = await flashcardsStore.createCardType({
			name: 'Basic',
			fields_schema: [
				{ label: 'Front', type: 'title' },
				{ label: 'Back', type: 'description' }
			],
			has_reverse: false
		});
	}

	return { deck, cardType };
}

/**
 * Saves a mapped liturgical flashcard payload into Supabase via flashcardsStore
 * (with in-memory optimistic deck stats updates).
 */
export async function saveLiturgicalFlashcard(
	payload: LiturgicalFlashcardPayload
): Promise<number> {
	const { deck, cardType } = await ensureLiturgicalDeckAndCardType();
	const frontKey = cardType.fields_schema[0]?.label || 'Front';
	const backKey = cardType.fields_schema[1]?.label || 'Back';

	return flashcardsStore.createFlashcardNote(
		deck.id,
		cardType.id,
		{
			[frontKey]: payload.front,
			[backKey]: payload.back
		},
		payload.tags
	);
}

export async function addLiturgicalDayToFlashcards(day: LiturgicalDay): Promise<number> {
	return saveLiturgicalFlashcard(buildDayFlashcardPayload(day));
}

export async function addSeasonToFlashcards(season: SeasonMeta): Promise<number> {
	return saveLiturgicalFlashcard(buildSeasonFlashcardPayload(season));
}

export async function addPrayerToFlashcards(prayer: PrayerDoc): Promise<number> {
	return saveLiturgicalFlashcard(buildPrayerFlashcardPayload(prayer));
}
