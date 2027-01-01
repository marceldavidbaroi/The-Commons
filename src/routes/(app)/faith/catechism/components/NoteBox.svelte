<script lang="ts">
	import { catechismStore } from '$lib/stores/catechism.svelte';

	interface Props {
		slug: string;
	}

	let { slug }: Props = $props();

	let expanded = $state(false);
	let lastSlug = $state('');

	const noteValue = $derived(catechismStore.getNoteValue(slug));
	const saveState = $derived(catechismStore.getNoteSaveState(slug));
	const isOpen = $derived(expanded || noteValue.length > 0 || saveState === 'error');

	$effect(() => {
		if (slug !== lastSlug) {
			lastSlug = slug;
			expanded = Boolean(catechismStore.getNoteValue(slug));
		}
	});

	function handleInput(e: Event) {
		const target = e.currentTarget as HTMLTextAreaElement;
		catechismStore.setNoteDraft(slug, target.value);
	}

	function handleBlur() {
		void catechismStore.flushNote(slug);
	}

	function handleRetry() {
		void catechismStore.retryNoteSave(slug);
	}
</script>

<div class="note-box">
	{#if !isOpen}
		<button type="button" class="note-trigger" onclick={() => (expanded = true)}>
			Add a personal note...
		</button>
	{:else}
		<div class="note-header">
			<label for="note-{slug}" class="note-label">Personal Note</label>
			<div class="note-status">
				{#if saveState === 'saving'}
					<span class="status-text">Saving...</span>
				{:else if saveState === 'saved'}
					<span class="status-text status-saved">Saved</span>
				{:else if saveState === 'error'}
					<span class="status-text status-error">Save failed —</span>
					<button type="button" class="retry-btn" onclick={handleRetry}>Retry</button>
				{/if}
			</div>
		</div>
		<textarea
			id="note-{slug}"
			class="note-textarea"
			rows="3"
			value={noteValue}
			oninput={handleInput}
			onblur={handleBlur}
			placeholder="Write a sentence or two in your own words..."
		></textarea>
	{/if}
</div>

<style>
	.note-box {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.note-trigger {
		align-self: flex-start;
		min-height: 44px;
		padding: 0 0.85rem;
		border-radius: 8px;
		border: 1px dashed var(--border-subtle, #e2dcd0);
		background: transparent;
		color: var(--text-muted, #57534e);
		font-size: 0.88rem;
		font-weight: 500;
		cursor: pointer;
	}

	.note-trigger:hover {
		color: var(--text-primary, #1c1917);
		background: #f8f5ee;
		border-style: solid;
	}

	.note-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.note-label {
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--text-muted, #57534e);
	}

	.note-status {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.78rem;
	}

	.status-text {
		color: var(--text-muted, #57534e);
	}

	.status-saved {
		color: #2f6b3c;
	}

	.status-error {
		color: #8b2626;
	}

	.retry-btn {
		border: none;
		background: transparent;
		color: #8b2626;
		font-size: 0.78rem;
		font-weight: 700;
		text-decoration: underline;
		cursor: pointer;
		padding: 0.15rem 0.25rem;
		min-height: 32px;
	}

	.note-textarea {
		width: 100%;
		padding: 0.7rem 0.85rem;
		border-radius: 8px;
		border: 1px solid var(--border-subtle, #e2dcd0);
		background: #fffdfa;
		color: var(--text-primary, #1c1917);
		font-family: inherit;
		font-size: 0.94rem;
		line-height: 1.6;
		resize: vertical;
		box-sizing: border-box;
	}

	.note-textarea:focus {
		outline: 2px solid #8a5a14;
		outline-offset: 1px;
	}
</style>
