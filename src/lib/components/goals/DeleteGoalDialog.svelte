<script lang="ts">
	interface Props {
		open: boolean;
		goalTitle: string;
		deleting?: boolean;
		error?: string | null;
		onConfirm: () => void;
		onCancel: () => void;
	}

	let {
		open,
		goalTitle,
		deleting = false,
		error = null,
		onConfirm,
		onCancel
	}: Props = $props();

	let confirmInput = $state('');

	const isMatch = $derived(
		goalTitle.trim().length > 0 && confirmInput.trim() === goalTitle.trim()
	);

	function handleCancel() {
		confirmInput = '';
		onCancel();
	}

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!isMatch || deleting) return;
		onConfirm();
	}
</script>

{#if open}
	<div
		class="goals-modal-backdrop"
		role="dialog"
		aria-modal="true"
		aria-labelledby="delete-goal-dialog-title"
	>
		<form onsubmit={handleSubmit} class="goals-modal">
			<h2 id="delete-goal-dialog-title" class="goals-modal-title">Delete Archived Goal</h2>
			<p class="goals-modal-body">
				This will permanently delete <strong>{goalTitle}</strong> along with all of its
				milestones, modules, tasks, Definition of Done criteria, and API tokens. This action
				cannot be undone.
			</p>

			<div style="margin-top: 14px;">
				<label for="confirm-goal-name" class="goals-field-label">
					Type <strong>{goalTitle}</strong> to confirm
				</label>
				<input
					id="confirm-goal-name"
					type="text"
					bind:value={confirmInput}
					placeholder={goalTitle}
					disabled={deleting}
					autocomplete="off"
					class="goals-input"
				/>
			</div>

			{#if error}
				<div class="goals-error" style="margin-top: 12px;">{error}</div>
			{/if}

			<div class="goals-modal-actions">
				<button
					type="button"
					onclick={handleCancel}
					disabled={deleting}
					class="goals-btn-secondary"
				>
					Cancel
				</button>
				<button type="submit" disabled={!isMatch || deleting} class="goals-btn-danger">
					{deleting ? 'Deleting...' : 'Delete Goal'}
				</button>
			</div>
		</form>
	</div>
{/if}
