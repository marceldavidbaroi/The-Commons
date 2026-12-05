<script lang="ts">
	import { WIDGET_REGISTRY } from '$lib/state/home-widgets.svelte';
	import type { HomeWidgetType } from '$lib/types/auth';

	interface Props {
		open: boolean;
		onClose: () => void;
		onAdd: (type: HomeWidgetType) => void;
	}

	let { open, onClose, onAdd }: Props = $props();

	const availableWidgets = Object.values(WIDGET_REGISTRY);

	function handleSelect(type: HomeWidgetType) {
		onAdd(type);
		onClose();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (open && e.key === 'Escape') {
			onClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="modal-backdrop" onclick={onClose}>
		<div
			class="modal-panel"
			role="dialog"
			aria-modal="true"
			aria-labelledby="add-widget-title"
			tabindex="-1"
			onclick={(e) => e.stopPropagation()}
		>
			<div class="modal-header">
				<h3 id="add-widget-title">Add Widget</h3>
				<button type="button" class="close-btn" onclick={onClose} aria-label="Close">
					&times;
				</button>
			</div>

			<div class="widget-options">
				{#each availableWidgets as item (item.type)}
					<button
						type="button"
						class="widget-option"
						onclick={() => handleSelect(item.type)}
					>
						<div class="option-info">
							<span class="option-title">{item.title}</span>
							<span class="option-desc">{item.description}</span>
						</div>
						<span class="option-add">+ Add</span>
					</button>
				{/each}
			</div>
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background-color: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1rem;
		z-index: 50;
	}

	.modal-panel {
		width: 100%;
		max-width: 420px;
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		padding: 1rem;
		box-shadow: 0 12px 28px rgba(0, 0, 0, 0.25);
	}

	.modal-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 0.75rem;
	}

	.modal-header h3 {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--text-primary);
	}

	.close-btn {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		font-size: 1.25rem;
		line-height: 1;
		cursor: pointer;
		padding: 0.125rem 0.375rem;
	}

	.close-btn:hover {
		color: var(--text-primary);
	}

	.widget-options {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.widget-option {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.75rem;
		background-color: var(--bg-tertiary);
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		text-align: left;
		cursor: pointer;
		transition: border-color 0.15s ease;
	}

	.widget-option:hover {
		border-color: var(--border-focus);
	}

	.option-info {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.option-title {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--text-primary);
	}

	.option-desc {
		font-size: 0.75rem;
		color: var(--text-secondary);
	}

	.option-add {
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--primary);
		white-space: nowrap;
	}
</style>
