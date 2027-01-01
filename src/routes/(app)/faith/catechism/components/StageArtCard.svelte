<script lang="ts">
	import type { StageArtworkMeta } from '$lib/liturgical/content/catechism/artwork';

	interface Props {
		artwork: StageArtworkMeta;
		title: string;
		subtitle: string;
		description?: string;
		completed: number;
		total: number;
		unitLabel?: string;
		onOpen: () => void;
	}

	let {
		artwork,
		title,
		subtitle,
		description = '',
		completed,
		total,
		unitLabel = '',
		onOpen
	}: Props = $props();

	let copied = $state(false);
	let copyError = $state(false);
	let resetTimer: ReturnType<typeof setTimeout> | null = null;

	const pct = $derived(total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0);

	async function copyPrompt(event: MouseEvent) {
		event.stopPropagation();
		copyError = false;
		try {
			await navigator.clipboard.writeText(artwork.prompt);
			copied = true;
		} catch {
			copyError = true;
		}
		if (resetTimer) clearTimeout(resetTimer);
		resetTimer = setTimeout(() => {
			copied = false;
			copyError = false;
		}, 1800);
	}
</script>

<article class="art-card" style="--card-accent: {artwork.accent}; --card-tint: {artwork.tint};">
	<div class="media-frame" class:has-image={Boolean(artwork.imageUrl)}>
		{#if artwork.imageUrl}
			<button type="button" class="media-open-btn" onclick={onOpen} aria-label="Open {title}">
				<img src={artwork.imageUrl} alt="{title} sacred art" class="card-img" loading="lazy" />
			</button>
		{:else}
			<div class="placeholder-surface">
				<button type="button" class="placeholder-hit" onclick={onOpen} aria-label="Open {title}">
					<span class="placeholder-frame" aria-hidden="true">
						<span class="placeholder-arch"></span>
						<span class="placeholder-label">{artwork.label}</span>
						<span class="placeholder-hint">4:3 · {artwork.filename}</span>
					</span>
				</button>
				<button
					type="button"
					class="copy-prompt-btn"
					class:copied
					onclick={copyPrompt}
					title="Copy Nano Banana image prompt"
					aria-label="Copy image prompt for {title}"
				>
					{#if copyError}
						Copy failed
					{:else if copied}
						Copied prompt
					{:else}
						Copy prompt
					{/if}
				</button>
			</div>
		{/if}
	</div>

	<button type="button" class="card-body" onclick={onOpen}>
		<div class="card-heading">
			<h3 class="card-title">{title}</h3>
			<span class="card-subtitle">{subtitle}</span>
		</div>

		{#if description}
			<p class="card-desc">{description}</p>
		{/if}

		<div class="card-footer">
			<div class="progress-track" aria-hidden="true">
				<div class="progress-fill" style="width: {pct}%"></div>
			</div>
			<div class="footer-row">
				<span class="card-count">
					{completed} / {total}{unitLabel ? ` ${unitLabel}` : ''}
				</span>
				<span class="open-cue" aria-hidden="true">Open →</span>
			</div>
		</div>
	</button>
</article>

<style>
	.art-card {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border-subtle, #e5dfd3);
		border-radius: 12px;
		background: #faf8f4;
		overflow: hidden;
		transition:
			border-color 160ms ease,
			box-shadow 160ms ease,
			transform 160ms ease;
	}

	.art-card:hover {
		border-color: color-mix(in srgb, var(--card-accent) 45%, #e5dfd3);
		box-shadow: 0 6px 16px rgba(28, 25, 23, 0.07);
		transform: translateY(-1px);
	}

	.media-frame {
		position: relative;
		aspect-ratio: 4 / 3;
		background: var(--card-tint);
		border-bottom: 1px solid var(--border-subtle, #e5dfd3);
		overflow: hidden;
	}

	.media-frame.has-image {
		background: transparent;
		border-bottom: none;
	}

	.media-open-btn,
	.placeholder-hit {
		display: block;
		width: 100%;
		height: 100%;
		padding: 0;
		border: none;
		background: transparent;
		cursor: pointer;
	}

	.card-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
		display: block;
		mix-blend-mode: multiply;
		transform: scale(1.08);
		transition: transform 240ms ease;
	}

	.art-card:hover .card-img {
		transform: scale(1.11);
	}

	.placeholder-surface {
		position: relative;
		width: 100%;
		height: 100%;
		background-image:
			linear-gradient(135deg, rgba(255, 253, 250, 0.55) 0%, rgba(255, 253, 250, 0) 60%),
			radial-gradient(circle at 50% 35%, rgba(255, 253, 250, 0.5), transparent 68%);
	}

	.placeholder-frame {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
		width: 100%;
		height: 100%;
		padding: 1rem;
		box-sizing: border-box;
	}

	.placeholder-arch {
		width: 44px;
		height: 54px;
		border: 1.5px solid color-mix(in srgb, var(--card-accent) 45%, transparent);
		border-bottom: none;
		border-radius: 26px 26px 0 0;
		margin-bottom: 0.25rem;
		opacity: 0.8;
	}

	.placeholder-label {
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--card-accent);
	}

	.placeholder-hint {
		font-size: 0.72rem;
		color: var(--text-muted, #57534e);
		font-variant-numeric: tabular-nums;
	}

	.copy-prompt-btn {
		position: absolute;
		top: 0.55rem;
		right: 0.55rem;
		min-height: 30px;
		padding: 0 0.6rem;
		border-radius: 6px;
		border: 1px solid color-mix(in srgb, var(--card-accent) 30%, #d6cfc2);
		background: rgba(255, 253, 250, 0.94);
		color: var(--text-primary, #1c1917);
		font-size: 0.72rem;
		font-weight: 600;
		cursor: pointer;
		transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
	}

	.copy-prompt-btn:hover {
		background: #fffdfa;
		border-color: var(--card-accent);
	}

	.copy-prompt-btn.copied {
		background: #2f6b3c;
		border-color: #2f6b3c;
		color: #fffdfa;
	}

	.card-body {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		flex: 1;
		padding: 0.55rem 0.9rem 0.8rem;
		border: none;
		background: transparent;
		text-align: left;
		cursor: pointer;
		color: inherit;
	}

	.card-heading {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
	}

	.card-title {
		margin: 0;
		font-size: 0.98rem;
		font-weight: 700;
		color: var(--text-primary, #1c1917);
		line-height: 1.25;
	}

	.card-subtitle {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--card-accent);
	}

	.card-desc {
		margin: 0;
		font-size: 0.81rem;
		line-height: 1.45;
		color: var(--text-muted, #57534e);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.card-footer {
		margin-top: auto;
		padding-top: 0.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.progress-track {
		width: 100%;
		height: 4px;
		border-radius: 999px;
		background: #ece7dc;
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		border-radius: 999px;
		background: var(--card-accent);
		transition: width 180ms ease;
	}

	.footer-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.card-count {
		font-size: 0.76rem;
		font-weight: 600;
		color: var(--text-muted, #57534e);
		font-variant-numeric: tabular-nums;
	}

	.open-cue {
		font-size: 0.76rem;
		font-weight: 600;
		color: var(--card-accent);
		opacity: 0;
		transform: translateX(-2px);
		transition: opacity 140ms ease, transform 140ms ease;
	}

	.art-card:hover .open-cue,
	.art-card:focus-within .open-cue {
		opacity: 1;
		transform: translateX(0);
	}

	@media (max-width: 640px) {
		.copy-prompt-btn {
			min-height: 34px;
			padding: 0 0.7rem;
		}
	}
</style>
