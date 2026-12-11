<script lang="ts">
	import { tick } from 'svelte';
	import mermaid from 'mermaid';
	import { themeStore } from '$lib/theme';
	import { renderMarkdown } from '$lib/utils/markdown';

	interface Props {
		content: string | null | undefined;
		emptyText?: string;
		class?: string;
	}

	let { content, emptyText = '', class: className = '' }: Props = $props();

	let containerEl = $state<HTMLDivElement | null>(null);
	const html = $derived(renderMarkdown(content));

	$effect(() => {
		const currentHtml = html;
		const currentTheme = $themeStore;
		const root = containerEl;
		if (!currentHtml || !root) return;

		let cancelled = false;
		const isDark =
			currentTheme === 'midnight' ||
			(typeof document !== 'undefined' && document.documentElement.classList.contains('dark'));

		tick().then(async () => {
			if (cancelled || !root) return;
			const blocks = Array.from(root.querySelectorAll<HTMLElement>('.mermaid-block'));
			if (blocks.length === 0) return;

			mermaid.initialize({
				startOnLoad: false,
				theme: 'base',
				securityLevel: 'strict',
				themeVariables: {
					darkMode: isDark,
					background: 'transparent',
					mainBkg: isDark ? '#201f1d' : '#ffffff',
					nodeBorder: isDark ? '#34302b' : '#e3ddd1',
					nodeTextColor: isDark ? '#ede8df' : '#2c2825',
					primaryColor: isDark ? '#201f1d' : '#ffffff',
					primaryBorderColor: isDark ? '#34302b' : '#e3ddd1',
					primaryTextColor: isDark ? '#ede8df' : '#2c2825',
					clusterBkg: isDark ? '#181716' : '#f6f4ee',
					clusterBorder: isDark ? '#34302b' : '#e3ddd1',
					titleColor: isDark ? '#ede8df' : '#2c2825',
					lineColor: isDark ? '#736c61' : '#948b82',
					arrowheadColor: isDark ? '#736c61' : '#948b82',
					defaultLinkColor: isDark ? '#736c61' : '#948b82',
					secondaryColor: isDark ? '#282623' : '#ede8de',
					tertiaryColor: isDark ? '#181716' : '#f6f4ee',
					fontFamily: 'var(--font-mono, monospace)',
					fontSize: '12px'
				}
			});

			for (let i = 0; i < blocks.length; i++) {
				if (cancelled) return;
				const block = blocks[i];
				const sourcePre = block.querySelector<HTMLElement>('pre.mermaid-source');
				const code = sourcePre?.textContent?.trim() ?? '';
				if (!code) continue;

				const existingDiagram = block.querySelector('.mermaid-diagram');
				if (existingDiagram) existingDiagram.remove();

				try {
					const renderId = `md-mermaid-${Math.random().toString(36).slice(2, 10)}-${i}`;
					const { svg } = await mermaid.render(renderId, code);
					if (cancelled) return;
					const wrapper = document.createElement('div');
					wrapper.className = 'mermaid-diagram';
					wrapper.innerHTML = svg;
					if (sourcePre) sourcePre.hidden = true;
					block.appendChild(wrapper);
				} catch {
					// Graceful fallback: keep the raw mermaid code block visible
					if (sourcePre) sourcePre.hidden = false;
				}
			}
		});

		return () => {
			cancelled = true;
		};
	});
</script>

{#if html}
	<div bind:this={containerEl} class="markdown-view {className}">
		{@html html}
	</div>
{:else if emptyText}
	<p class="markdown-view-empty">{emptyText}</p>
{/if}

<style>
	.markdown-view {
		color: var(--text-primary);
		font-size: 0.875rem;
		line-height: 1.55;
		word-break: break-word;
	}

	.markdown-view-empty {
		margin: 0;
		font-size: 0.85rem;
		color: var(--text-muted, var(--text-secondary));
	}

	.markdown-view :global(p) {
		margin: 0 0 0.55em;
	}

	.markdown-view :global(p:last-child) {
		margin-bottom: 0;
	}

	.markdown-view :global(h1),
	.markdown-view :global(h2),
	.markdown-view :global(h3),
	.markdown-view :global(h4) {
		margin: 0.9em 0 0.35em;
		font-weight: 600;
		line-height: 1.3;
	}

	.markdown-view :global(h1) {
		font-size: 1.15rem;
	}

	.markdown-view :global(h2) {
		font-size: 1.05rem;
	}

	.markdown-view :global(h3),
	.markdown-view :global(h4) {
		font-size: 0.95rem;
	}

	.markdown-view :global(h1:first-child),
	.markdown-view :global(h2:first-child),
	.markdown-view :global(h3:first-child),
	.markdown-view :global(h4:first-child) {
		margin-top: 0;
	}

	.markdown-view :global(ul) {
		list-style-type: disc;
		padding-left: 1.3rem;
		margin: 0 0 0.55em;
	}

	.markdown-view :global(ol) {
		list-style-type: decimal;
		padding-left: 1.3rem;
		margin: 0 0 0.55em;
	}

	.markdown-view :global(li) {
		margin: 0.15em 0;
	}

	.markdown-view :global(li:has(> input[type='checkbox'])) {
		list-style: none;
		margin-left: -1.1rem;
	}

	.markdown-view :global(input[type='checkbox']) {
		margin-right: 0.4rem;
		vertical-align: middle;
	}

	.markdown-view :global(code) {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.82em;
		padding: 0.1em 0.35em;
		border-radius: 4px;
		background: var(--bg-subtle, rgba(127, 127, 127, 0.12));
	}

	.markdown-view :global(pre) {
		margin: 0.5em 0;
		padding: 0.65rem 0.8rem;
		border-radius: 6px;
		overflow-x: auto;
		background: var(--bg-subtle, rgba(127, 127, 127, 0.12));
	}

	.markdown-view :global(pre code) {
		padding: 0;
		background: transparent;
		font-size: 0.8rem;
	}

	.markdown-view :global(blockquote) {
		margin: 0.5em 0;
		padding-left: 0.75rem;
		border-left: 3px solid var(--border-primary, rgba(127, 127, 127, 0.35));
		color: var(--text-secondary);
	}

	.markdown-view :global(table) {
		width: 100%;
		border-collapse: collapse;
		margin: 0.5em 0;
		font-size: 0.82rem;
	}

	.markdown-view :global(th),
	.markdown-view :global(td) {
		border: 1px solid var(--border-primary, rgba(127, 127, 127, 0.25));
		padding: 0.35rem 0.5rem;
		text-align: left;
	}

	.markdown-view :global(th) {
		font-weight: 600;
		background: var(--bg-subtle, rgba(127, 127, 127, 0.08));
	}

	.markdown-view :global(a) {
		color: var(--accent-primary, inherit);
		text-decoration: underline;
	}

	.markdown-view :global(.mermaid-block) {
		margin: 0.65em 0;
	}

	.markdown-view :global(.mermaid-diagram) {
		padding: 0.75rem;
		border: 1px solid var(--border-primary, rgba(127, 127, 127, 0.25));
		border-radius: 6px;
		background: var(--bg-subtle, rgba(127, 127, 127, 0.04));
		overflow-x: auto;
	}

	.markdown-view :global(.mermaid-diagram svg) {
		max-width: 100%;
		height: auto;
		display: block;
	}
</style>
