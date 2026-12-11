<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import MarkdownEditor from '$lib/components/ui/MarkdownEditor.svelte';
	import { htmlToMd } from '$lib/utils/markdown';

	interface Props {
		open: boolean;
		noteKey: string | number | null;
		kicker: string;
		title: string;
		content: string | null;
		placeholder?: string;
		ariaLabel?: string;
		onClose: () => void;
		onChange: (markdown: string | null) => void;
	}

	let {
		open,
		noteKey,
		kicker,
		title,
		content,
		placeholder = 'Write in GitHub-Flavored Markdown (## Heading, - [ ] Checklist, ```mermaid)...',
		ariaLabel = 'Note Editor',
		onClose,
		onChange
	}: Props = $props();

	let copied = $state(false);
	const LEGACY_HTML_RE = /^\s*<[a-zA-Z!/]/;

	const normalizedContent = $derived(
		content && LEGACY_HTML_RE.test(content) ? htmlToMd(content) : content
	);

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && open) {
			onClose();
		}
	}

	async function handleCopyMarkdown() {
		const md = `# ${title}\n\n${normalizedContent ?? ''}`.trim();
		await navigator.clipboard.writeText(md);
		copied = true;
		setTimeout(() => {
			copied = false;
		}, 2000);
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="goals-drawer-backdrop"
		onclick={onClose}
		role="presentation"
		transition:fade={{ duration: 180, easing: cubicOut }}
	></div>

	<aside
		class="goals-drawer"
		style="width: min(720px, 100vw); max-width: 720px;"
		aria-label={ariaLabel}
		transition:fly={{ x: 520, duration: 220, easing: cubicOut }}
	>
		<div class="goals-drawer-header">
			<div class="goals-drawer-titles">
				<span class="goals-drawer-kicker">{kicker}</span>
				<h2 class="goals-drawer-title">{title}</h2>
			</div>
			<div style="display: flex; align-items: center; gap: 8px;">
				<button
					type="button"
					onclick={handleCopyMarkdown}
					class="goals-btn-secondary goals-btn-sm"
					title="Copy as Markdown"
				>
					{copied ? 'Copied!' : 'Copy MD'}
				</button>
				<button
					type="button"
					onclick={onClose}
					aria-label="Close note"
					class="goals-btn-secondary goals-btn-sm"
				>
					Done
				</button>
			</div>
		</div>

		<div class="goals-drawer-body" style="padding: 16px; overflow-y: auto; flex: 1;">
			{#key noteKey}
				<MarkdownEditor
					value={normalizedContent}
					onChange={onChange}
					{placeholder}
					rows={16}
					defaultMode="auto"
					{ariaLabel}
				/>
			{/key}
		</div>
	</aside>
{/if}
