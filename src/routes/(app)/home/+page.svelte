<script lang="ts">
	import { onMount } from 'svelte';
	import versionInfo from '$lib/version.json';
	import { homeWidgetsStore } from '$lib/state/home-widgets.svelte';
	import TaskReminderWidget from '$lib/components/home/TaskReminderWidget.svelte';
	import AddWidgetModal from '$lib/components/home/AddWidgetModal.svelte';
	import TodayLiturgicalWidget from '../liturgical/components/TodayLiturgicalWidget.svelte';
	import DayDetailDrawer from '../liturgical/components/DayDetailDrawer.svelte';
	import type { LiturgicalDay } from '$lib/liturgical/types';

	let showAddModal = $state(false);
	let selectedLiturgicalDay = $state<LiturgicalDay | null>(null);

	onMount(() => {
		homeWidgetsStore.loadWidgets();
	});
</script>

<svelte:head>
	<title>The Commons</title>
</svelte:head>

<div class="home-page">
	<header class="home-header">
		<div class="home-title-group">
			<h1 class="home-title">Home</h1>
			<span class="home-count">{homeWidgetsStore.widgets.length}</span>
		</div>

		<div class="home-actions">
			<a href="/settings" class="home-btn home-btn-ghost">Settings</a>
			<button
				type="button"
				class="home-btn home-btn-primary"
				onclick={() => (showAddModal = true)}
			>
				+ Add Widget
			</button>
		</div>
	</header>

	<TodayLiturgicalWidget onSelectDay={(day) => (selectedLiturgicalDay = day)} />

	{#if homeWidgetsStore.widgets.length === 0}
		<div class="home-empty">
			<p>No widgets on your home page yet.</p>
			<button
				type="button"
				class="home-btn home-btn-primary"
				onclick={() => (showAddModal = true)}
			>
				+ Add Widget
			</button>
		</div>
	{:else}
		<div class="widgets-grid">
			{#each homeWidgetsStore.widgets as widget (widget.id)}
				{#if widget.type === 'task_reminders'}
					<TaskReminderWidget
						config={widget.config}
						onUpdateConfig={(partial) => homeWidgetsStore.updateWidgetConfig(widget.id, partial)}
						onRemove={() => homeWidgetsStore.removeWidget(widget.id)}
					/>
				{/if}
			{/each}
		</div>
	{/if}

	<footer class="home-version">
		The Commons &middot; Frontend v{versionInfo.frontend} &middot; Backend v{versionInfo.backend}
	</footer>
</div>

<AddWidgetModal
	open={showAddModal}
	onClose={() => (showAddModal = false)}
	onAdd={(type) => homeWidgetsStore.addWidget(type)}
/>

<DayDetailDrawer
	day={selectedLiturgicalDay}
	onClose={() => (selectedLiturgicalDay = null)}
/>

<style>
	.home-page {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		width: 100%;
	}

	.home-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		min-height: 40px;
	}

	.home-title-group {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.home-title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
		color: var(--text-primary);
		letter-spacing: -0.015em;
	}

	.home-count {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--text-secondary);
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		padding: 0.0625rem 0.45rem;
		border-radius: 9999px;
	}

	.home-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.home-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 32px;
		padding: 0 0.75rem;
		font-size: 0.8125rem;
		font-weight: 500;
		border-radius: var(--radius-md);
		text-decoration: none;
		cursor: pointer;
		border: 1px solid transparent;
		transition: background-color 0.15s ease, border-color 0.15s ease;
	}

	.home-btn-primary {
		background-color: var(--primary);
		color: #fff;
	}

	.home-btn-primary:hover {
		opacity: 0.92;
	}

	.home-btn-ghost {
		background-color: transparent;
		border-color: var(--border-subtle);
		color: var(--text-secondary);
	}

	.home-btn-ghost:hover {
		background-color: var(--bg-secondary);
		color: var(--text-primary);
	}

	.widgets-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr));
		gap: 1rem;
		align-items: start;
	}

	.home-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		padding: 2.5rem 1rem;
		background-color: var(--bg-secondary);
		border: 1px dashed var(--border-subtle);
		border-radius: var(--radius-md);
		color: var(--text-secondary);
		font-size: 0.875rem;
	}

	.home-empty p {
		margin: 0;
	}

	.home-version {
		margin-top: 1rem;
		font-size: 0.75rem;
		color: var(--text-secondary);
		opacity: 0.8;
		text-align: center;
	}
</style>
