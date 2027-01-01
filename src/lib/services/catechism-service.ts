import { getSupabaseClient } from '$lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';

export const CATECHISM_PAGE_SIZE = 20;

export const CATECHISM_PROGRESS_COLS =
	'id, lesson_slug, status, is_bookmarked, personal_note, completed_at, updated_at';

export type CatechismLessonStatus = 'not_started' | 'in_progress' | 'completed';

export interface CatechismProgressRow {
	id: string;
	lesson_slug: string;
	status: CatechismLessonStatus;
	is_bookmarked: boolean;
	personal_note: string | null;
	completed_at: string | null;
	updated_at: string;
}

export interface CatechismProgressCursor {
	updated_at: string;
	id: string;
}

export interface CatechismProgressPatch {
	status?: CatechismLessonStatus;
	is_bookmarked?: boolean;
	personal_note?: string | null;
	completed_at?: string | null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getClient(client?: SupabaseClient<Database>): any {
	return client || getSupabaseClient();
}

function normalizeRow(row: Record<string, unknown>): CatechismProgressRow {
	const rawStatus = row.status;
	const status: CatechismLessonStatus =
		rawStatus === 'in_progress' || rawStatus === 'completed' ? rawStatus : 'not_started';

	return {
		id: String(row.id),
		lesson_slug: String(row.lesson_slug),
		status,
		is_bookmarked: Boolean(row.is_bookmarked),
		personal_note: typeof row.personal_note === 'string' ? row.personal_note : null,
		completed_at: typeof row.completed_at === 'string' ? row.completed_at : null,
		updated_at: String(row.updated_at)
	};
}

/**
 * Fetch a keyset-paginated page of catechism progress rows (fixed batch size 20),
 * ordered by updated_at DESC, id DESC.
 */
export async function fetchProgressPage(
	cursor?: CatechismProgressCursor,
	customClient?: SupabaseClient<Database>
): Promise<{
	items: CatechismProgressRow[];
	nextCursor: CatechismProgressCursor | null;
	hasMore: boolean;
}> {
	const supabase = getClient(customClient);
	let query = supabase
		.from('catechism_progress')
		.select(CATECHISM_PROGRESS_COLS)
		.order('updated_at', { ascending: false })
		.order('id', { ascending: false })
		.limit(CATECHISM_PAGE_SIZE);

	if (cursor) {
		query = query.or(
			`updated_at.lt.${cursor.updated_at},and(updated_at.eq.${cursor.updated_at},id.lt.${cursor.id})`
		);
	}

	const { data, error } = await query;
	if (error) throw error;

	const items = ((data ?? []) as Record<string, unknown>[]).map(normalizeRow);
	const hasMore = items.length === CATECHISM_PAGE_SIZE;
	const last = items[items.length - 1];

	return {
		items,
		hasMore,
		nextCursor: hasMore && last ? { updated_at: last.updated_at, id: last.id } : null
	};
}

/**
 * Fetch all progress rows for the signed-in user by paging in batches of 20
 * with a keyset cursor (no OFFSET, no dropped rows past 20).
 */
export async function fetchAllProgress(
	customClient?: SupabaseClient<Database>
): Promise<CatechismProgressRow[]> {
	const seen = new Set<string>();
	const all: CatechismProgressRow[] = [];
	let cursor: CatechismProgressCursor | undefined;

	for (let pageIndex = 0; pageIndex < 50; pageIndex++) {
		const page = await fetchProgressPage(cursor, customClient);
		for (const item of page.items) {
			if (!seen.has(item.lesson_slug)) {
				seen.add(item.lesson_slug);
				all.push(item);
			}
		}
		if (!page.hasMore || !page.nextCursor) break;
		cursor = page.nextCursor;
	}

	return all;
}

/**
 * Atomically upsert a single lesson's progress row, merging the patch with the
 * existing row so concurrent or partial updates never clear untouched fields.
 */
export async function upsertProgress(
	lessonSlug: string,
	patch: CatechismProgressPatch,
	existing?: CatechismProgressRow | null,
	customClient?: SupabaseClient<Database>
): Promise<CatechismProgressRow> {
	const supabase = getClient(customClient);
	const {
		data: { user },
		error: authError
	} = await supabase.auth.getUser();
	if (authError) throw authError;
	if (!user) throw new Error('You must be signed in to save Catechism progress.');

	const payload = {
		user_id: user.id,
		lesson_slug: lessonSlug,
		status: patch.status ?? existing?.status ?? 'not_started',
		is_bookmarked: patch.is_bookmarked ?? existing?.is_bookmarked ?? false,
		personal_note:
			patch.personal_note !== undefined
				? patch.personal_note
				: (existing?.personal_note ?? null),
		completed_at:
			patch.completed_at !== undefined ? patch.completed_at : (existing?.completed_at ?? null)
	};

	const { data, error } = await supabase
		.from('catechism_progress')
		.upsert(payload, { onConflict: 'user_id,lesson_slug' })
		.select(CATECHISM_PROGRESS_COLS)
		.single();

	if (error) throw error;
	return normalizeRow(data as Record<string, unknown>);
}
