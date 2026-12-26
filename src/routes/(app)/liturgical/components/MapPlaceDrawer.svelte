<script lang="ts">
	import type { LibraryEntry } from '$lib/liturgical/content';
	import {
		formatCitationBangla,
		getBibleSearchUrl,
		renderLiturgicalMarkdown
	} from '$lib/liturgical/utils';

	interface Props {
		place: LibraryEntry | null;
		onClose: () => void;
		onPrev?: () => void;
		onNext?: () => void;
		hasPrev?: boolean;
		hasNext?: boolean;
		onInspectFeastDate?: (dateKey: string) => void;
	}

	let {
		place,
		onClose,
		onPrev,
		onNext,
		hasPrev = false,
		hasNext = false,
		onInspectFeastDate
	}: Props = $props();

	let drawerWidth = $state(580);
	let isResizing = $state(false);

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && place) {
			onClose();
		}
	}

	function startResize(e: PointerEvent) {
		e.preventDefault();
		isResizing = true;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}

	function onResizeMove(e: PointerEvent) {
		if (!isResizing) return;
		const maxW = Math.min(1100, window.innerWidth - 24);
		const next = window.innerWidth - e.clientX;
		drawerWidth = Math.max(360, Math.min(maxW, Math.round(next)));
	}

	function stopResize() {
		isResizing = false;
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if place}
	<div class="drawer-backdrop" role="presentation" onclick={onClose}></div>

	<div
		class="drawer-panel"
		class:resizing={isResizing}
		style="width: min(100vw, {drawerWidth}px);"
		role="dialog"
		aria-modal="true"
		aria-label={place.title_en}
	>
		<button
			type="button"
			class="resize-handle"
			aria-label="Resize drawer"
			onpointerdown={startResize}
			onpointermove={onResizeMove}
			onpointerup={stopResize}
			onpointercancel={stopResize}
			onkeydown={(e) => {
				if (e.key === 'ArrowLeft') {
					drawerWidth = Math.min(1100, drawerWidth + 24);
				} else if (e.key === 'ArrowRight') {
					drawerWidth = Math.max(360, drawerWidth - 24);
				}
			}}
		></button>
		<header class="drawer-header">
			<div>
				{#if place.period || place.subtitle}
					<div class="drawer-kicker">
						{#if place.period}{place.period}{/if}
						{#if place.period && place.subtitle}&nbsp;&bull;&nbsp;{/if}
						{#if place.subtitle}{place.subtitle}{/if}
					</div>
				{/if}
				<h2 class="drawer-title">{place.title_en}</h2>
				{#if place.title_bn}
					<p class="drawer-title-bn" lang="bn">{place.title_bn}</p>
				{/if}
			</div>
			<button type="button" class="close-btn" aria-label="Close place details" onclick={onClose}>
				&times;
			</button>
		</header>

		<div class="drawer-body">
			{#if place.period || place.from_to || place.modern_name}
				<div class="meta-cards">
					{#if place.period}
						<div class="meta-card">
							<span class="meta-label">Time Period &bull; সময়কাল</span>
							<span class="meta-val">{place.period}</span>
							{#if place.period_bn}
								<span class="meta-val-bn" lang="bn">{place.period_bn}</span>
							{/if}
						</div>
					{/if}
					{#if place.from_to}
						<div class="meta-card">
							<span class="meta-label">Route (From &rarr; To)</span>
							<span class="meta-val">{place.from_to}</span>
							{#if place.from_to_bn}
								<span class="meta-val-bn" lang="bn">{place.from_to_bn}</span>
							{/if}
						</div>
					{/if}
					{#if place.modern_name}
						<div class="meta-card">
							<span class="meta-label">Called Now (Modern Name)</span>
							<span class="meta-val">{place.modern_name}</span>
							{#if place.modern_name_bn}
								<span class="meta-val-bn" lang="bn">{place.modern_name_bn}</span>
							{/if}
						</div>
					{/if}
				</div>
			{/if}

			<div class="markdown-body">
				{@html renderLiturgicalMarkdown(place.body, { stripLeadingH1: true })}
			</div>

			{#if place.bible_refs && place.bible_refs.length > 0}
				<div class="meta-card">
					<span class="meta-label">Bible References &bull; বাইবেল পাঠ</span>
					<div class="bible-list">
						{#each place.bible_refs as ref (ref)}
							<a
								href={getBibleSearchUrl(ref)}
								target="_blank"
								rel="noopener noreferrer"
								class="bible-chip"
							>
								<span class="bible-en">{ref}</span>
								<span class="bible-bn" lang="bn">({formatCitationBangla(ref)})</span>
								<span class="bible-ext">&nearr;</span>
							</a>
						{/each}
					</div>
				</div>
			{/if}
		</div>

		<footer class="drawer-footer">
			<div class="step-nav">
				<button type="button" class="nav-btn" disabled={!hasPrev} onclick={onPrev}>
					&lsaquo; Prev
				</button>
				<button type="button" class="nav-btn" disabled={!hasNext} onclick={onNext}>
					Next &rsaquo;
				</button>
			</div>
			{#if place.feast_date && onInspectFeastDate}
				<button
					type="button"
					class="feast-btn"
					onclick={() => onInspectFeastDate?.(place!.feast_date!)}
				>
					View Feast Day
				</button>
			{/if}
		</footer>
	</div>
{/if}

<style>
	.drawer-backdrop {
		position: fixed;
		inset: 0;
		background-color: rgba(24, 22, 19, 0.35);
		z-index: 60;
	}

	.drawer-panel {
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		width: min(100vw, 580px);
		background-color: #fffdfa;
		border-left: 4px solid #9e2a2b;
		z-index: 61;
		display: flex;
		flex-direction: column;
		box-shadow: -8px 0 24px rgba(0, 0, 0, 0.08);
	}

	.drawer-panel.resizing {
		user-select: none;
	}

	.resize-handle {
		position: absolute;
		top: 0;
		left: -6px;
		bottom: 0;
		width: 10px;
		padding: 0;
		border: none;
		background: transparent;
		cursor: ew-resize;
		z-index: 2;
	}

	.resize-handle:hover,
	.drawer-panel.resizing .resize-handle {
		background: rgba(158, 42, 43, 0.16);
	}

	.drawer-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 1rem 1.15rem;
		border-bottom: 1px solid var(--border-subtle, #e5e0d5);
		background: #fcfaf5;
	}

	.drawer-kicker {
		font-size: 0.72rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--text-muted, #6b655c);
		margin-bottom: 0.2rem;
	}

	.drawer-title {
		margin: 0;
		font-size: 1.15rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
	}

	.drawer-title-bn {
		margin: 0.15rem 0 0;
		font-size: 0.92rem;
		color: var(--text-muted, #6b655c);
	}

	.close-btn {
		width: 30px;
		height: 30px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		background: transparent;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: 6px;
		font-size: 1.2rem;
		line-height: 1;
		color: var(--text-muted, #6b655c);
		cursor: pointer;
		flex-shrink: 0;
	}

	.close-btn:hover {
		background: #f3efe6;
		color: var(--text-primary, #1c1917);
	}

	.drawer-body {
		flex: 1;
		overflow-y: auto;
		padding: 1rem 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.meta-cards {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.meta-card {
		background: #f7f5f0;
		border: 1px solid var(--border-subtle, #e5e0d5);
		border-radius: 7px;
		padding: 0.6rem 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}

	.meta-label {
		font-size: 0.68rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--text-muted, #6b655c);
	}

	.meta-val {
		font-size: 0.88rem;
		font-weight: 600;
		color: var(--text-primary, #1c1917);
	}

	.meta-val-bn {
		font-size: 0.8rem;
		color: var(--text-muted, #57534e);
	}

	.bible-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.25rem;
	}

	.bible-chip {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.3rem 0.55rem;
		border-radius: 5px;
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #d6cfc2);
		text-decoration: none;
		font-size: 0.8rem;
		color: var(--text-primary, #1c1917);
	}

	.bible-chip:hover {
		background: #f3efe6;
	}

	.bible-en {
		font-weight: 600;
	}

	.bible-bn {
		font-size: 0.75rem;
		color: var(--text-muted, #6b655c);
	}

	.bible-ext {
		font-size: 0.75rem;
		color: var(--text-muted, #6b655c);
	}

	.markdown-body :global(h2) {
		margin: 0.5rem 0 0.45rem;
		font-size: 1rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		padding-bottom: 0.25rem;
		border-bottom: 1px solid var(--border-subtle, #ece7dc);
	}

	.markdown-body :global(p),
	.markdown-body :global(li) {
		font-size: 0.92rem;
		line-height: 1.65;
		color: var(--text-primary, #292524);
	}

	.markdown-body :global(ul) {
		padding-left: 1.15rem;
		margin: 0.35rem 0;
	}

	.drawer-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.75rem 1.15rem;
		border-top: 1px solid var(--border-subtle, #e5e0d5);
		background: #fcfaf5;
	}

	.step-nav {
		display: inline-flex;
		gap: 0.35rem;
	}

	.nav-btn,
	.feast-btn {
		padding: 0.36rem 0.7rem;
		font-size: 0.78rem;
		font-weight: 600;
		border-radius: 6px;
		background: #fffdfa;
		border: 1px solid var(--border-subtle, #d6cfc2);
		color: var(--text-primary, #1c1917);
		cursor: pointer;
	}

	.nav-btn:hover:not(:disabled),
	.feast-btn:hover {
		background: #f3efe6;
	}

	.nav-btn:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
</style>
