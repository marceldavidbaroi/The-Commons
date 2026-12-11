<script lang="ts">
	import { page } from '$app/stores';
	import { env } from '$env/dynamic/public';
	import { goalsStore } from '$lib/state/goals.svelte';
	import {
		fetchGoalApiTokens,
		provisionGoalApiToken,
		revokeGoalApiToken
	} from '$lib/services/goal-tokens-service';
	import type {
		GoalApiToken,
		GoalApiTokenScope,
		ProvisionedGoalApiToken
	} from '$lib/types/goals';
	import {
		buildCommonsSyncScript,
		buildSetupPrompt,
		PROJECT_KEY_SLUG_REGEX
	} from '$lib/utils/goal-prompts';

	const goalId = $derived(Number($page.params.id));

	let tokens = $state<GoalApiToken[]>([]);
	let loadingTokens = $state(false);
	let errorMsg = $state<string | null>(null);

	// Editable project_key
	let projectKeyInput = $state('');
	let savingProjectKey = $state(false);
	let projectKeySaved = $state(false);

	// Generate key modal
	let generateOpen = $state(false);
	let newKeyLabel = $state('Auto-generated project key');
	let newKeyScope = $state<GoalApiTokenScope>('read_write');
	let generatingKey = $state(false);

	// One-time reveal
	let revealedToken = $state<ProvisionedGoalApiToken | null>(null);
	let copiedToken = $state(false);
	let copiedEnv = $state(false);
	let copiedPrompt = $state(false);
	let copiedSyncScript = $state(false);
	let revokingId = $state<number | null>(null);

	const PROD_APP_URL = 'https://the-commons-cl5.pages.dev';
	const apiBaseUrl = `${(env.PUBLIC_APP_URL || PROD_APP_URL).replace(/\/+$/, '')}/api/v1`;

	const envSnippet = $derived(
		revealedToken
			? [
					`THE_COMMONS_API_URL=${apiBaseUrl}`,
					`THE_COMMONS_PROJECT_KEY=${projectKeyInput.trim() || goalsStore.goalDraft?.project_key || '<project_key>'}`,
					`THE_COMMONS_GOAL_TOKEN=${revealedToken.token}`
				].join('\n')
			: ''
	);

	$effect(() => {
		if (!Number.isFinite(goalId)) return;
		errorMsg = null;
		loadingTokens = true;
		Promise.all([goalsStore.loadGoalDetail(goalId), fetchGoalApiTokens(goalId)])
			.then(([, fetchedTokens]) => {
				tokens = fetchedTokens;
				projectKeyInput = goalsStore.goalDraft?.project_key ?? '';
			})
			.catch((err) => {
				errorMsg = err instanceof Error ? err.message : 'Failed to load access tokens';
			})
			.finally(() => {
				loadingTokens = false;
			});
	});

	async function handleSaveProjectKey(e: SubmitEvent) {
		e.preventDefault();
		if (savingProjectKey || !Number.isFinite(goalId)) return;
		const trimmed = projectKeyInput.trim();
		if (trimmed && !PROJECT_KEY_SLUG_REGEX.test(trimmed)) {
			errorMsg = 'Project key must use lowercase letters, numbers, and hyphens only.';
			return;
		}
		savingProjectKey = true;
		errorMsg = null;
		try {
			await goalsStore.updateProjectKey(goalId, trimmed || null);
			projectKeyInput = trimmed;
			projectKeySaved = true;
			setTimeout(() => {
				projectKeySaved = false;
			}, 2000);
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to save project key';
		} finally {
			savingProjectKey = false;
		}
	}

	async function handleGenerateKey(e: SubmitEvent) {
		e.preventDefault();
		if (generatingKey || !Number.isFinite(goalId)) return;
		generatingKey = true;
		errorMsg = null;
		try {
			const created = await provisionGoalApiToken(
				goalId,
				newKeyLabel.trim() || 'Auto-generated project key',
				newKeyScope
			);
			revealedToken = created;
			tokens = [
				{
					id: created.id,
					user_id: goalsStore.goalDraft?.user_id ?? '',
					goal_id: goalId,
					project_key: goalsStore.goalDraft?.project_key ?? null,
					label: created.label,
					token_prefix: created.token_prefix,
					scope: created.scope,
					last_used_at: null,
					expires_at: null,
					revoked_at: null,
					created_at: created.created_at
				},
				...tokens
			];
			generateOpen = false;
			newKeyLabel = 'Auto-generated project key';
			newKeyScope = 'read_write';
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to generate access token';
		} finally {
			generatingKey = false;
		}
	}

	async function handleRevoke(tokenId: number) {
		if (revokingId === tokenId) return;
		revokingId = tokenId;
		errorMsg = null;
		try {
			await revokeGoalApiToken(tokenId);
			tokens = tokens.filter((t) => t.id !== tokenId);
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to revoke token';
		} finally {
			if (revokingId === tokenId) revokingId = null;
		}
	}

	async function copyText(text: string, which: 'token' | 'env' | 'prompt' | 'sync') {
		await navigator.clipboard.writeText(text);
		if (which === 'token') {
			copiedToken = true;
			setTimeout(() => (copiedToken = false), 2000);
		} else if (which === 'env') {
			copiedEnv = true;
			setTimeout(() => (copiedEnv = false), 2000);
		} else if (which === 'sync') {
			copiedSyncScript = true;
			setTimeout(() => (copiedSyncScript = false), 2000);
		} else {
			copiedPrompt = true;
			setTimeout(() => (copiedPrompt = false), 2000);
		}
	}

	async function handleCopySyncScript() {
		if (!Number.isFinite(goalId)) return;
		await copyText(buildCommonsSyncScript(goalId), 'sync');
	}

	async function handleCopySetupPrompt() {
		const prompt = buildSetupPrompt({
			apiUrl: apiBaseUrl,
			projectKey: projectKeyInput.trim() || goalsStore.goalDraft?.project_key,
			goalId
		});
		await copyText(prompt, 'prompt');
	}

	function formatDate(iso: string | null): string {
		if (!iso) return 'Never';
		return new Date(iso).toLocaleString();
	}
</script>

<div class="goals-detail-page">
	<div class="goals-sticky-bar">
		<div class="goals-sticky-bar-inner">
			<a href={`/goal/${goalId}`} class="goals-back-link">← Back to Goal</a>
			<div class="goals-bar-actions">
				<button type="button" onclick={handleCopySyncScript} class="goals-btn-secondary">
					{copiedSyncScript ? 'Copied Sync Script!' : 'Copy Sync Script'}
				</button>
				<button type="button" onclick={handleCopySetupPrompt} class="goals-btn-secondary">
					{copiedPrompt ? 'Copied Setup Prompt!' : 'Copy Setup Prompt'}
				</button>
				<button type="button" onclick={() => (generateOpen = true)} class="goals-btn-primary">
					+ Generate New Key
				</button>
			</div>
		</div>
	</div>

	<div class="goals-detail-container">
		<header style="margin-bottom: 16px;">
			<h1 class="goals-header-title" style="font-size: 1.25rem;">
				Access Tokens
				{#if goalsStore.goalDraft?.title}
					<span class="goals-muted" style="font-weight: 400; font-size: 0.95rem;">
						· {goalsStore.goalDraft.title}
					</span>
				{/if}
			</h1>
		</header>

		{#if errorMsg}
			<div class="goals-error" style="margin-bottom: 16px;">{errorMsg}</div>
		{/if}

		{#if revealedToken}
			<section
				class="goals-section"
				style="margin-bottom: 16px; border-color: var(--accent, #2563eb);"
			>
				<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
					<h2 class="goals-section-title" style="margin: 0;">New Access Token (Shown Once)</h2>
					<button
						type="button"
						onclick={() => (revealedToken = null)}
						class="goals-btn-secondary goals-btn-sm"
					>
						Dismiss
					</button>
				</div>
				<p class="goals-muted" style="font-size: 0.85rem; margin: 6px 0 10px;">
					Copy this key now. It will not be shown again.
				</p>
				<div style="display: flex; gap: 8px; align-items: center; margin-bottom: 10px;">
					<code
						style="flex: 1; padding: 8px 10px; border: 1px solid var(--border, #e2e8f0); border-radius: 6px; font-size: 0.85rem; overflow-x: auto;"
					>
						{revealedToken.token}
					</code>
					<button
						type="button"
						onclick={() => revealedToken && copyText(revealedToken.token, 'token')}
						class="goals-btn-secondary goals-btn-sm"
					>
						{copiedToken ? 'Copied!' : 'Copy Token'}
					</button>
				</div>
				<div style="display: flex; flex-direction: column; gap: 6px;">
					<div style="display: flex; justify-content: space-between; align-items: center;">
						<span class="goals-field-label" style="margin: 0;">.env Snippet</span>
						<button
							type="button"
							onclick={() => copyText(envSnippet, 'env')}
							class="goals-btn-secondary goals-btn-sm"
						>
							{copiedEnv ? 'Copied .env!' : 'Copy .env'}
						</button>
					</div>
					<pre
						style="margin: 0; padding: 10px; border: 1px solid var(--border, #e2e8f0); border-radius: 6px; font-size: 0.8rem; overflow-x: auto;"
					>{envSnippet}</pre>
				</div>
			</section>
		{/if}

		<div class="goals-sections">
			<section class="goals-section">
				<h2 class="goals-section-title">Project Key</h2>
				<form onsubmit={handleSaveProjectKey} class="goals-inline-form">
					<input
						type="text"
						bind:value={projectKeyInput}
						placeholder="e.g., my-repo-name"
						aria-label="Project Key"
						class="goals-input"
						style="flex: 1;"
					/>
					<button type="submit" disabled={savingProjectKey} class="goals-btn-secondary">
						{projectKeySaved ? 'Saved!' : savingProjectKey ? 'Saving...' : 'Save Key'}
					</button>
				</form>
			</section>

			<section class="goals-section">
				<h2 class="goals-section-title">Active Keys ({tokens.length})</h2>
				{#if loadingTokens}
					<p class="goals-muted">Loading tokens...</p>
				{:else if tokens.length === 0}
					<p class="goals-muted">
						No active access tokens yet. Click "Generate New Key" to connect an external repository.
					</p>
				{:else}
					<div style="display: flex; flex-direction: column; gap: 8px;">
						{#each tokens as tok (tok.id)}
							<div
								style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border: 1px solid var(--border, #e2e8f0); border-radius: 6px;"
							>
								<div style="display: flex; flex-direction: column; gap: 2px;">
									<div style="display: flex; align-items: center; gap: 8px;">
										<strong style="font-size: 0.9rem;">{tok.label}</strong>
										<code style="font-size: 0.8rem;">{tok.token_prefix}••••</code>
										<span class="goals-count-pill">{tok.scope}</span>
									</div>
									<div class="goals-muted" style="font-size: 0.78rem;">
										Created: {formatDate(tok.created_at)} · Last used: {formatDate(tok.last_used_at)}
									</div>
								</div>
								<button
									type="button"
									onclick={() => handleRevoke(tok.id)}
									disabled={revokingId === tok.id}
									class="goals-btn-secondary goals-btn-sm"
								>
									{revokingId === tok.id ? 'Revoking...' : 'Revoke'}
								</button>
							</div>
						{/each}
					</div>
				{/if}
			</section>
		</div>
	</div>
</div>

{#if generateOpen}
	<div
		class="goals-modal-backdrop"
		role="dialog"
		aria-modal="true"
		aria-labelledby="generate-key-title"
	>
		<form onsubmit={handleGenerateKey} class="goals-modal">
			<h2 id="generate-key-title" class="goals-modal-title">Generate New Key</h2>
			<div style="margin-top: 12px;">
				<label for="token-label-input" class="goals-field-label">Label</label>
				<input
					id="token-label-input"
					type="text"
					bind:value={newKeyLabel}
					required
					placeholder="e.g., Local Dev Agent"
					class="goals-input"
				/>
			</div>
			<div style="margin-top: 12px;">
				<label for="token-scope-select" class="goals-field-label">Scope</label>
				<select id="token-scope-select" bind:value={newKeyScope} class="goals-input">
					<option value="read_write">read_write (Read & update milestones/tasks/DoD)</option>
					<option value="read">read (Read-only)</option>
				</select>
			</div>
			<div class="goals-modal-actions">
				<button
					type="button"
					onclick={() => (generateOpen = false)}
					disabled={generatingKey}
					class="goals-btn-secondary"
				>
					Cancel
				</button>
				<button type="submit" disabled={generatingKey} class="goals-btn-primary">
					{generatingKey ? 'Generating...' : 'Generate'}
				</button>
			</div>
		</form>
	</div>
{/if}
