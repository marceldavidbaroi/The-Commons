<script lang="ts">
	import type { GoalTask } from '$lib/types/goals';
	import { buildTaskAiPrompt } from '$lib/utils/goal-prompts';

	interface Props {
		open: boolean;
		task: GoalTask | null;
		goalId: number;
		projectKey?: string | null;
		onClose: () => void;
	}

	let { open, task, goalId, projectKey = null, onClose }: Props = $props();
	let copied = $state(false);

	async function handleCopyPrompt() {
		if (!task) return;
		const prompt = buildTaskAiPrompt({ task, goalId, projectKey });
		await navigator.clipboard.writeText(prompt);
		copied = true;
		setTimeout(() => {
			copied = false;
		}, 2000);
	}
</script>

{#if open && task}
	<div
		class="goals-modal-backdrop"
		role="dialog"
		aria-modal="true"
		aria-labelledby="task-detail-title"
	>
		<div class="goals-modal" style="max-width: 560px; width: 100%;">
			<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
				<div style="display: flex; align-items: center; gap: 8px;">
					<h2 id="task-detail-title" class="goals-modal-title" style="margin: 0;">
						Task #{task.id}
					</h2>
					{#if task.source === 'api'}
						<span class="goals-count-pill">API</span>
					{/if}
				</div>
				<div style="display: flex; gap: 8px;">
					<button type="button" onclick={handleCopyPrompt} class="goals-btn-secondary goals-btn-sm">
						{copied ? 'Copied!' : 'Copy AI Prompt'}
					</button>
					<button type="button" onclick={onClose} class="goals-btn-secondary goals-btn-sm">
						Close
					</button>
				</div>
			</div>

			<div style="margin-top: 12px; display: flex; flex-direction: column; gap: 12px;">
				<div>
					<div class="goals-field-label">Title</div>
					<div style="font-weight: 500;">{task.title}</div>
				</div>

				<div>
					<label for="task-detail-desc" class="goals-field-label">Description</label>
					<textarea
						id="task-detail-desc"
						rows="4"
						value={task.description ?? ''}
						oninput={(e) => (task.description = e.currentTarget.value || null)}
						placeholder="Detailed issue context, repro steps, or file paths..."
						class="goals-textarea"
					></textarea>
				</div>

				{#if task.resolution_note}
					<div>
						<div class="goals-field-label">Resolution Note</div>
						<p style="margin: 0; font-size: 0.88rem; white-space: pre-wrap;">
							{task.resolution_note}
						</p>
					</div>
				{/if}

				{#if task.external_ref}
					<div>
						<div class="goals-field-label">External Ref</div>
						<code style="font-size: 0.85rem;">{task.external_ref}</code>
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}
