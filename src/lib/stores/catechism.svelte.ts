import * as catechismService from '$lib/services/catechism-service';
import type {
	CatechismProgressPatch,
	CatechismProgressRow
} from '$lib/services/catechism-service';

export type NoteSaveState = 'idle' | 'saving' | 'saved' | 'error';

const NOTE_DEBOUNCE_MS = 800;

class CatechismStore {
	progressMap = $state<Map<string, CatechismProgressRow>>(new Map());
	noteDrafts = $state<Map<string, string>>(new Map());
	noteSaveStates = $state<Map<string, NoteSaveState>>(new Map());
	loaded = $state(false);
	loading = $state(false);
	error = $state<string | null>(null);

	private noteTimers = new Map<string, ReturnType<typeof setTimeout>>();
	private inFlightLoads: Promise<void> | null = null;
	private inFlightSaves = new Map<string, Promise<CatechismProgressRow | null>>();

	private setProgressRow(row: CatechismProgressRow): void {
		const next = new Map(this.progressMap);
		next.set(row.lesson_slug, row);
		this.progressMap = next;
	}

	private setNoteState(slug: string, state: NoteSaveState): void {
		const next = new Map(this.noteSaveStates);
		next.set(slug, state);
		this.noteSaveStates = next;
	}

	private setDraft(slug: string, text: string | null): void {
		const next = new Map(this.noteDrafts);
		if (text === null) {
			next.delete(slug);
		} else {
			next.set(slug, text);
		}
		this.noteDrafts = next;
	}

	getProgress(slug: string): CatechismProgressRow | null {
		return this.progressMap.get(slug) ?? null;
	}

	getNoteValue(slug: string): string {
		if (this.noteDrafts.has(slug)) {
			return this.noteDrafts.get(slug) ?? '';
		}
		return this.progressMap.get(slug)?.personal_note ?? '';
	}

	getNoteSaveState(slug: string): NoteSaveState {
		return this.noteSaveStates.get(slug) ?? 'idle';
	}

	async loadProgress(force = false): Promise<void> {
		if (this.loaded && !force) return;
		if (this.inFlightLoads) return this.inFlightLoads;

		this.loading = !this.loaded;
		this.error = null;

		const run = (async () => {
			try {
				const rows = await catechismService.fetchAllProgress();
				const next = new Map<string, CatechismProgressRow>();
				for (const row of rows) {
					next.set(row.lesson_slug, row);
				}
				this.progressMap = next;
				this.loaded = true;
			} catch (err) {
				this.error = err instanceof Error ? err.message : 'Failed to load Catechism progress.';
			} finally {
				this.loading = false;
				this.inFlightLoads = null;
			}
		})();

		this.inFlightLoads = run;
		return run;
	}

	private async applyPatch(
		slug: string,
		patch: CatechismProgressPatch
	): Promise<CatechismProgressRow> {
		const existing = this.progressMap.get(slug) ?? null;
		const updated = await catechismService.upsertProgress(slug, patch, existing);
		this.setProgressRow(updated);
		return updated;
	}

	async markOpened(slug: string): Promise<CatechismProgressRow | null> {
		const existing = this.progressMap.get(slug);
		if (existing && (existing.status === 'in_progress' || existing.status === 'completed')) {
			return existing;
		}
		try {
			return await this.applyPatch(slug, { status: 'in_progress' });
		} catch (err) {
			this.error = err instanceof Error ? err.message : 'Failed to update lesson status.';
			return null;
		}
	}

	async toggleCompleted(slug: string): Promise<CatechismProgressRow | null> {
		const existing = this.progressMap.get(slug);
		const isDone = existing?.status === 'completed';
		try {
			return await this.applyPatch(slug, {
				status: isDone ? 'in_progress' : 'completed',
				completed_at: isDone ? null : new Date().toISOString()
			});
		} catch (err) {
			this.error = err instanceof Error ? err.message : 'Failed to update completion status.';
			return null;
		}
	}

	async toggleBookmark(slug: string): Promise<CatechismProgressRow | null> {
		const existing = this.progressMap.get(slug);
		const nextBookmarked = !(existing?.is_bookmarked ?? false);
		try {
			return await this.applyPatch(slug, {
				is_bookmarked: nextBookmarked
			});
		} catch (err) {
			this.error = err instanceof Error ? err.message : 'Failed to update bookmark.';
			return null;
		}
	}

	setNoteDraft(slug: string, text: string): void {
		this.setDraft(slug, text);
		this.setNoteState(slug, 'saving');

		const existingTimer = this.noteTimers.get(slug);
		if (existingTimer) clearTimeout(existingTimer);

		const timer = setTimeout(() => {
			this.noteTimers.delete(slug);
			void this.saveNoteNow(slug);
		}, NOTE_DEBOUNCE_MS);

		this.noteTimers.set(slug, timer);
	}

	async saveNoteNow(slug: string): Promise<CatechismProgressRow | null> {
		const timer = this.noteTimers.get(slug);
		if (timer) {
			clearTimeout(timer);
			this.noteTimers.delete(slug);
		}

		if (!this.noteDrafts.has(slug)) {
			const inflight = this.inFlightSaves.get(slug);
			return inflight ?? (this.progressMap.get(slug) ?? null);
		}

		const draftText = this.noteDrafts.get(slug) ?? '';
		const normalized = draftText.trim() === '' ? null : draftText;
		this.setNoteState(slug, 'saving');

		const savePromise = (async () => {
			try {
				const updated = await this.applyPatch(slug, { personal_note: normalized });
				// Clear draft only if user hasn't typed newer text while saving
				if (this.noteDrafts.get(slug) === draftText) {
					this.setDraft(slug, null);
					this.setNoteState(slug, 'saved');
				}
				return updated;
			} catch {
				// Keep draft text in memory so user can retry without data loss
				this.setNoteState(slug, 'error');
				return null;
			} finally {
				this.inFlightSaves.delete(slug);
			}
		})();

		this.inFlightSaves.set(slug, savePromise);
		return savePromise;
	}

	async flushNote(slug?: string): Promise<void> {
		if (slug) {
			await this.saveNoteNow(slug);
			return;
		}
		const pending = new Set<string>([
			...this.noteTimers.keys(),
			...this.noteDrafts.keys(),
			...this.inFlightSaves.keys()
		]);
		await Promise.all([...pending].map((s) => this.saveNoteNow(s)));
	}

	async retryNoteSave(slug: string): Promise<CatechismProgressRow | null> {
		return this.saveNoteNow(slug);
	}

	reset(): void {
		for (const timer of this.noteTimers.values()) clearTimeout(timer);
		this.noteTimers.clear();
		this.inFlightSaves.clear();
		this.progressMap = new Map();
		this.noteDrafts = new Map();
		this.noteSaveStates = new Map();
		this.loaded = false;
		this.loading = false;
		this.error = null;
	}
}

export const catechismStore = new CatechismStore();
