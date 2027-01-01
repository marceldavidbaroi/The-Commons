<script lang="ts">
	import type { PrayerDoc } from '$lib/liturgical/content';

	interface Props {
		prayer: PrayerDoc;
		defaultLang?: 'bn' | 'en';
	}

	let { prayer, defaultLang = 'bn' }: Props = $props();

	let open = $state(false);
	let lang = $state<'bn' | 'en'>('bn');
	let rootEl = $state<HTMLSpanElement | null>(null);
	let btnEl = $state<HTMLButtonElement | null>(null);
	let popoverStyle = $state('');

	const hasExplanation = $derived(
		Boolean(prayer.about_bn || prayer.about_en || prayer.summary_bn || prayer.summary_en)
	);

	const text = $derived.by(() => {
		if (lang === 'bn') {
			return prayer.about_bn || prayer.summary_bn || prayer.about_en || prayer.summary_en;
		}
		return prayer.about_en || prayer.summary_en || prayer.about_bn || prayer.summary_bn;
	});

	const title = $derived(lang === 'bn' ? prayer.title_bn || prayer.title_en : prayer.title_en);
	const source = $derived(lang === 'bn' ? prayer.source_bn : prayer.source_en);

	function updatePosition() {
		if (!btnEl) return;
		const rect = btnEl.getBoundingClientRect();
		const width = Math.min(340, window.innerWidth - 24);
		const gap = 8;

		let left = rect.right - width;
		if (left < 12) left = 12;
		if (left + width > window.innerWidth - 12) {
			left = Math.max(12, window.innerWidth - width - 12);
		}

		const estimatedHeight = 200;
		const spaceBelow = window.innerHeight - rect.bottom - gap;
		const openUp = spaceBelow < estimatedHeight && rect.top > spaceBelow;

		if (openUp) {
			const bottom = Math.max(12, window.innerHeight - rect.top + gap);
			popoverStyle = `width:${width}px;left:${left}px;bottom:${bottom}px;top:auto;`;
		} else {
			const top = Math.min(window.innerHeight - 12, rect.bottom + gap);
			popoverStyle = `width:${width}px;left:${left}px;top:${top}px;bottom:auto;`;
		}
	}

	function toggle(e: MouseEvent) {
		e.stopPropagation();
		if (!open) {
			lang = defaultLang;
			updatePosition();
		}
		open = !open;
	}

	function handleWindowClick(e: MouseEvent) {
		if (!open || !rootEl) return;
		if (!rootEl.contains(e.target as Node)) {
			open = false;
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (open && e.key === 'Escape') {
			open = false;
		}
	}

	function handleScrollOrResize() {
		if (open) updatePosition();
	}
</script>

<svelte:window
	onclick={handleWindowClick}
	onkeydown={handleKeydown}
	onresize={handleScrollOrResize}
	onscroll={handleScrollOrResize}
/>

{#if hasExplanation}
	<span class="info-wrap" bind:this={rootEl}>
		<button
			bind:this={btnEl}
			type="button"
			class="info-btn"
			class:active={open}
			aria-label="About {prayer.title_en}"
			aria-expanded={open}
			aria-haspopup="dialog"
			title="About this prayer"
			onclick={toggle}
		>
			i
		</button>

		{#if open}
			<div
				class="info-popover"
				style={popoverStyle}
				role="dialog"
				aria-label="Explanation of {prayer.title_en}"
				tabindex="-1"
				onclick={(e) => e.stopPropagation()}
				onkeydown={(e) => e.stopPropagation()}
			>
				<div class="popover-head">
					<strong class="popover-title" lang={lang === 'bn' ? 'bn' : 'en'}>{title}</strong>
					<div class="popover-lang" role="group" aria-label="Explanation language">
						<button
							type="button"
							class="lang-pill"
							class:active={lang === 'bn'}
							aria-pressed={lang === 'bn'}
							lang="bn"
							onclick={() => (lang = 'bn')}
						>
							বাংলা
						</button>
						<button
							type="button"
							class="lang-pill"
							class:active={lang === 'en'}
							aria-pressed={lang === 'en'}
							onclick={() => (lang = 'en')}
						>
							English
						</button>
					</div>
				</div>

				<p class="popover-body" lang={lang === 'bn' ? 'bn' : 'en'}>
					{text}
				</p>

				{#if source}
					<p class="popover-source" lang={lang === 'bn' ? 'bn' : 'en'}>
						{lang === 'bn' ? 'সূত্র:' : 'Source:'} {source}
						{#if (lang === 'bn' && prayer.status_bn === 'draft') || (lang === 'en' && prayer.status_en === 'draft')}
							<span class="draft-tag">(draft)</span>
						{/if}
					</p>
				{/if}
			</div>
		{/if}
	</span>
{/if}

<style>
	.info-wrap {
		position: relative;
		display: inline-flex;
		align-items: center;
		flex-shrink: 0;
	}

	.info-btn {
		width: 22px;
		height: 22px;
		padding: 0;
		border-radius: 9999px;
		border: 1px solid #d7d0c2;
		background-color: #faf8f3;
		color: #5f5952;
		font-family: Georgia, serif;
		font-style: italic;
		font-size: 0.78rem;
		font-weight: 700;
		line-height: 1;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	.info-btn:hover,
	.info-btn.active {
		background-color: #ece6d9;
		border-color: #b9b09f;
		color: #1f1d1a;
	}

	.info-popover {
		position: fixed;
		max-height: min(60vh, 420px);
		overflow-y: auto;
		padding: 0.85rem 0.95rem;
		background-color: #fffdfa;
		border: 1px solid #d8d1c3;
		border-radius: 8px;
		box-shadow: 0 10px 28px rgba(24, 22, 19, 0.16);
		z-index: 120;
		text-align: left;
		cursor: default;
	}

	.popover-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}

	.popover-title {
		font-size: 0.875rem;
		font-weight: 650;
		color: #1f1d1a;
		line-height: 1.35;
	}

	.popover-lang {
		display: inline-flex;
		flex-shrink: 0;
		padding: 2px;
		background-color: #f3efe7;
		border: 1px solid #e2dccf;
		border-radius: 5px;
	}

	.lang-pill {
		border: none;
		background: transparent;
		padding: 0.14rem 0.45rem;
		font-size: 0.7rem;
		font-weight: 500;
		color: #5f5952;
		border-radius: 4px;
		cursor: pointer;
		white-space: nowrap;
	}

	.lang-pill.active {
		background-color: #fffdfa;
		color: #1f1d1a;
		font-weight: 600;
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
	}

	.popover-body {
		margin: 0;
		font-size: 0.85rem;
		line-height: 1.6;
		color: #2c2925;
	}

	.popover-body[lang='bn'] {
		font-size: 0.9rem;
		line-height: 1.75;
	}

	.popover-source {
		margin: 0.6rem 0 0;
		padding-top: 0.45rem;
		border-top: 1px solid #ede9e0;
		font-size: 0.72rem;
		color: #6b655e;
	}

	.draft-tag {
		font-style: italic;
	}
</style>
