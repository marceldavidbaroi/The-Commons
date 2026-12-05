<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		subtitle?: string;
		onRemove?: () => void;
		headerActions?: Snippet;
		children: Snippet;
	}

	let { title, subtitle, onRemove, headerActions, children }: Props = $props();
</script>

<section class="widget-card">
	<header class="widget-header">
		<div class="widget-title-group">
			<h2 class="widget-title">{title}</h2>
			{#if subtitle}
				<span class="widget-subtitle">{subtitle}</span>
			{/if}
		</div>

		<div class="widget-controls">
			{#if headerActions}
				{@render headerActions()}
			{/if}
			{#if onRemove}
				<button
					type="button"
					class="widget-remove-btn"
					onclick={onRemove}
					title="Remove widget"
					aria-label="Remove {title} widget"
				>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			{/if}
		</div>
	</header>

	<div class="widget-body">
		{@render children()}
	</div>
</section>

<style>
	.widget-card {
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.widget-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.625rem 0.875rem;
		border-bottom: 1px solid var(--border-subtle);
		flex-wrap: wrap;
	}

	.widget-title-group {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		min-width: 0;
	}

	.widget-title {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--text-primary);
		letter-spacing: -0.01em;
	}

	.widget-subtitle {
		font-size: 0.75rem;
		color: var(--text-secondary);
		white-space: nowrap;
	}

	.widget-controls {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.widget-remove-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		padding: 0;
		border: 1px solid transparent;
		border-radius: 0.375rem;
		background: transparent;
		color: var(--text-secondary);
		cursor: pointer;
		transition: color 0.15s ease, background-color 0.15s ease;
	}

	.widget-remove-btn:hover {
		color: var(--danger);
		background-color: var(--bg-tertiary);
	}

	.widget-remove-btn svg {
		width: 14px;
		height: 14px;
	}

	.widget-body {
		padding: 0.5rem 0.875rem 0.75rem;
	}
</style>
