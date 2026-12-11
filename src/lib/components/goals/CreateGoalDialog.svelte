<script lang="ts">
	import { PROJECT_KEY_SLUG_REGEX, slugifyProjectKey } from '$lib/utils/goal-prompts';

	interface Props {
		open: boolean;
		creating?: boolean;
		onCreate: (title: string, projectKey: string | null) => void;
		onClose: () => void;
	}

	let { open, creating = false, onCreate, onClose }: Props = $props();
	let title = $state('');
	let projectKey = $state('');
	let projectKeyEdited = $state(false);
	let keyError = $state<string | null>(null);

	function handleTitleInput(value: string) {
		title = value;
		if (!projectKeyEdited) {
			projectKey = slugifyProjectKey(value);
			keyError = null;
		}
	}

	function handleProjectKeyInput(value: string) {
		projectKey = value;
		projectKeyEdited = true;
		keyError = null;
	}

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		const trimmedTitle = title.trim();
		const trimmedKey = projectKey.trim();
		if (!trimmedTitle || creating) return;
		if (trimmedKey && !PROJECT_KEY_SLUG_REGEX.test(trimmedKey)) {
			keyError = 'Use lowercase letters, numbers, and hyphens only (e.g. my-repo-v1).';
			return;
		}
		onCreate(trimmedTitle, trimmedKey || null);
		title = '';
		projectKey = '';
		projectKeyEdited = false;
		keyError = null;
	}

	function handleClose() {
		if (creating) return;
		title = '';
		projectKey = '';
		projectKeyEdited = false;
		keyError = null;
		onClose();
	}
</script>

{#if open}
	<div
		class="goals-modal-backdrop"
		role="dialog"
		aria-modal="true"
		aria-labelledby="create-goal-title"
	>
		<form onsubmit={handleSubmit} class="goals-modal">
			<h2 id="create-goal-title" class="goals-modal-title">Create Goal</h2>
			<div style="margin-top: 12px;">
				<label for="goal-title-input" class="goals-field-label">Goal Title</label>
				<input
					id="goal-title-input"
					type="text"
					value={title}
					oninput={(e) => handleTitleInput(e.currentTarget.value)}
					required
					placeholder="e.g., Ship The Commons v1"
					class="goals-input"
				/>
			</div>
			<div style="margin-top: 12px;">
				<label for="goal-project-key-input" class="goals-field-label">
					Project Key (optional slug)
				</label>
				<input
					id="goal-project-key-input"
					type="text"
					value={projectKey}
					oninput={(e) => handleProjectKeyInput(e.currentTarget.value)}
					placeholder="e.g., ship-the-commons-v1"
					class="goals-input"
				/>
				{#if keyError}
					<p class="goals-error" style="margin-top: 6px;">{keyError}</p>
				{/if}
			</div>
			<div class="goals-modal-actions">
				<button type="button" onclick={handleClose} disabled={creating} class="goals-btn-secondary">
					Cancel
				</button>
				<button
					type="submit"
					disabled={!title.trim() || creating}
					class="goals-btn-primary"
				>
					{creating ? 'Creating...' : 'Create'}
				</button>
			</div>
		</form>
	</div>
{/if}
