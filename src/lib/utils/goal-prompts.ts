import type { GoalTask } from '$lib/types/goals';

export const PROJECT_KEY_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyProjectKey(title: string): string {
	return title
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export function buildSetupPrompt(params: {
	apiUrl: string;
	projectKey: string | null | undefined;
	goalId: number;
}): string {
	const projectKey = params.projectKey?.trim() || '<project_key>';
	const { apiUrl, goalId } = params;

	return `Set up The Commons Goal & Task Sync for this repository:

1. Environment (never commit secrets):
   - Ensure \`.env\` and \`.commons/.sync-state.json\` are in \`.gitignore\`.
   - Commit \`.commons/\` (\`goal.json\`, \`dod.json\`, \`milestones/*.json\`, \`modules/*.json\`) to git for future reference.
   - Verify/add in \`.env\`:
     THE_COMMONS_API_URL=${apiUrl}
     THE_COMMONS_PROJECT_KEY=${projectKey}
     THE_COMMONS_GOAL_TOKEN=<paste-your-tc_goal_-token>

2. Local Workspace Cache & File-Wise Sync (\`.commons/\`):
   - Maintain a local \`.commons/\` folder instead of calling the API on every small step:
     - \`.commons/goal.json\` (goal metadata + \`project_key\`)
     - \`.commons/dod.json\` (Definition of Done items)
     - \`.commons/milestones/m-<id>-<slug>.json\` (milestone metadata)
     - \`.commons/modules/mod-<id>-<slug>.json\` (module + its tasks)
     - \`.commons/.sync-state.json\` (gitignored; tracks per-file SHA-256 \`hash\`, \`last_synced_at\`, and \`remote_updated_at\`)
   - Work locally against \`.commons/\` files, then sync file-wise when ready:
     - **Pull (Delta-Only):** Always call \`GET $THE_COMMONS_API_URL/goals/${goalId}/sync?since=<last_sync_at>\` (omit \`since\` on first pull) so only changed files are downloaded and written.
     - **Push (File-Wise):** Only \`POST\`/\`PATCH\` files whose local SHA-256 hash changed since \`last_synced_at\`.
     - **Conflicts:** Before pushing, check \`/sync?since=...\`; abort and warn if both the local file hash and remote \`updated_at\` changed.

3. Add a project rule or skill (e.g. \`.agents/skills/commons-goals/SKILL.md\` or \`AGENTS.md\`) with these instructions:
   - **Plain, Human-Understandable English (Mandatory):**
     - Write \`north_star\`, \`final_outcome\`, milestone/module/task titles, \`description\`, \`acceptance_note\`, \`resolution_note\`, \`retrospective_note\`, and DoD criteria in **clear, everyday English** that a **non-technical end user** can read and understand.
     - Explain *what* the feature or fix achieves for the user and *why* it matters — avoid developer jargon, raw file paths, function/symbol names, or internal implementation shorthand (put commit SHAs/branches in \`external_ref\` only).
   - **GitHub-Flavored Markdown (GFM) & Mermaid Format (Mandatory):**
     - Write all long-form fields (\`goals.north_star\`, \`goals.final_outcome\`, \`milestones.retrospective_note\`, \`modules.description\`, \`dod_items.criterion\`, and \`tasks.{description, acceptance_note, resolution_note}\`) in clean **GitHub-Flavored Markdown (GFM)** (\`## headings\`, \`- bullets\`, \`- [ ] checklists\`, \`\\\`code\\\`\`, GFM tables, blockquotes) — **never raw HTML** (no \`<p>\`, \`<ul>\`, \`<div>\`, etc.).
     - Use fenced \`\`\`mermaid blocks (\`flowchart\`, \`sequenceDiagram\`, \`stateDiagram-v2\`) inside \`modules.description\` or other Markdown fields to document business logic, state transitions, and workflows.
     - Scope Milestone Definition of Done items by setting \`milestone_id\` on \`dod_items\` (or \`null\` for Goal-level DoD).
   - Auth header: \`Authorization: Bearer $THE_COMMONS_GOAL_TOKEN\` (\`Content-Type: application/json\`)
   - Goal ID: \`${goalId}\` (cannot create new goals via API; can update goal details and create/update milestones, modules, and tasks).
   - Endpoints & Workflow:
     - **Delta Sync (Preferred):** \`GET $THE_COMMONS_API_URL/goals/${goalId}/sync?since=<iso>\` (returns only changed \`goal\`, \`dod_items\`, \`milestones\`, and \`modules\` with their tasks + \`server_time\`).
     - Inspect full goal (first-time / fallback): \`GET $THE_COMMONS_API_URL/goals/${goalId}?task_status=todo,in_progress\`
     - Update goal details: \`PATCH $THE_COMMONS_API_URL/goals/${goalId}\`
     - Create / update / delete milestone (main feature): \`POST $THE_COMMONS_API_URL/goals/${goalId}/milestones\`, \`PATCH\` / \`DELETE $THE_COMMONS_API_URL/milestones/{milestoneId}\`
     - Create / update / delete module (core section): \`POST $THE_COMMONS_API_URL/goals/${goalId}/modules\`, \`PATCH\` / \`DELETE $THE_COMMONS_API_URL/modules/{moduleId}\`
     - Create / update / mark done / delete Definition of Done: \`POST $THE_COMMONS_API_URL/goals/${goalId}/dod\`, \`PATCH\` / \`DELETE $THE_COMMONS_API_URL/dod/{dodId}\` (mark \`is_done: true\` when related tasks are done)
     - Create task: \`POST $THE_COMMONS_API_URL/goals/${goalId}/tasks\` with \`{ "module_id": <int>, "title": "...", "tag": "feature|bug|test|refactor|perf|docs|chore|design|research", "description": "...", "acceptance_note": "...", "estimated_minutes": 60 }\` (\`tag\` defaults to \`"feature"\`; can also be updated via \`PATCH /tasks/{taskId}\`)
     - Claim task before coding: \`PATCH $THE_COMMONS_API_URL/tasks/{taskId}\` with \`{ "status": "in_progress" }\`
     - Complete task after tests/typecheck pass: \`PATCH $THE_COMMONS_API_URL/tasks/{taskId}\` with \`{ "status": "done", "actual_minutes": <int>, "resolution_note": "<plain-English summary of what changed and checks passed>", "external_ref": "<commit/branch>" }\`
     - Drop task (soft-cut only): \`DELETE $THE_COMMONS_API_URL/tasks/{taskId}\`
   - Optional CLI helper: Click **Copy Sync Script** on the Access Tokens page to save \`scripts/commons-sync.mjs\` (\`node scripts/commons-sync.mjs pull\`, \`push\`, or \`push --file <path>\`).`;
}

export function buildCommonsSyncScript(goalId: number): string {
	return `#!/usr/bin/env node
/**
 * File-wise sync between local .commons/ JSON files and The Commons Public API.
 * Usage:
 *   node scripts/commons-sync.mjs pull
 *   node scripts/commons-sync.mjs push [--file <path>]
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const COMMONS_DIR = path.join(ROOT, '.commons');
const STATE_PATH = path.join(COMMONS_DIR, '.sync-state.json');

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\\r?\\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const idx = trimmed.indexOf('=');
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !process.env[key]) process.env[key] = val;
  }
}

loadEnv();
const API_URL = (process.env.THE_COMMONS_API_URL || '').replace(/\\/+$/, '');
const TOKEN = process.env.THE_COMMONS_GOAL_TOKEN || '';
const GOAL_ID = ${goalId};

if (!API_URL || !TOKEN) {
  console.error('Missing THE_COMMONS_API_URL or THE_COMMONS_GOAL_TOKEN in .env');
  process.exit(1);
}

const sha256 = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';

function readState() {
  if (!fs.existsSync(STATE_PATH)) return {};
  return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
}

function writeState(state) {
  fs.mkdirSync(COMMONS_DIR, { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\\n', 'utf8');
}

function writeJsonFile(relPath, data, remoteUpdatedAt, state) {
  const fullPath = path.join(COMMONS_DIR, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  const content = JSON.stringify(data, null, 2) + '\\n';
  if (fs.existsSync(fullPath)) {
    const curHash = sha256(fs.readFileSync(fullPath, 'utf8'));
    const prev = state[relPath];
    if (prev && curHash !== prev.hash && remoteUpdatedAt && prev.remote_updated_at !== remoteUpdatedAt) {
      console.warn(\`CONFLICT skipped \${relPath}: both local and remote changed.\`);
      return;
    }
    if (prev && remoteUpdatedAt && prev.remote_updated_at === remoteUpdatedAt && curHash === prev.hash) {
      return;
    }
  }
  fs.writeFileSync(fullPath, content, 'utf8');
  state[relPath] = {
    hash: sha256(content),
    last_synced_at: new Date().toISOString(),
    remote_updated_at: remoteUpdatedAt || null
  };
}

async function api(method, endpoint, body) {
  const res = await fetch(\`\${API_URL}\${endpoint}\`, {
    method,
    headers: { Authorization: \`Bearer \${TOKEN}\`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const json = await res.json();
  if (!res.ok) throw new Error(\`\${method} \${endpoint} -> \${res.status}: \${json?.error?.message || res.statusText}\`);
  return json;
}

async function pull() {
  const state = readState();
  const since = state._meta?.last_sync_at || null;
  const query = since ? \`?since=\${encodeURIComponent(since)}\` : '';
  const delta = await api('GET', \`/goals/\${GOAL_ID}/sync\${query}\`);

  if (delta.goal) {
    writeJsonFile('goal.json', delta.goal, delta.goal.updated_at, state);
  }
  if (delta.dod_items) {
    const dodLatest = delta.dod_items.map((d) => d.updated_at || '').sort().at(-1) || delta.server_time;
    writeJsonFile('dod.json', delta.dod_items, dodLatest, state);
  }
  for (const ms of delta.milestones || []) {
    writeJsonFile(\`milestones/m-\${ms.id}-\${slugify(ms.title)}.json\`, ms, ms.updated_at, state);
  }
  for (const mod of delta.modules || []) {
    const latestTaskTs = (mod.tasks || []).map((t) => t.updated_at || '').sort().at(-1) || '';
    const modTs = [mod.updated_at || '', latestTaskTs].sort().at(-1) || delta.server_time;
    writeJsonFile(\`modules/mod-\${mod.id}-\${slugify(mod.title)}.json\`, mod, modTs, state);
  }

  state._meta = { last_sync_at: delta.server_time };
  writeState(state);
  console.log(\`Delta pull complete (since=\${since || 'initial'}).\`);
}

async function push(targetFile) {
  const state = readState();
  const files = targetFile
    ? [path.relative(COMMONS_DIR, path.resolve(targetFile))]
    : Object.keys(state).filter((k) => k !== '_meta');

  const since = state._meta?.last_sync_at || null;
  const remoteMap = new Map();
  if (since) {
    const delta = await api('GET', \`/goals/\${GOAL_ID}/sync?since=\${encodeURIComponent(since)}\`);
    if (delta.goal) remoteMap.set('goal.json', delta.goal.updated_at);
    if (delta.dod_items) remoteMap.set('dod.json', delta.server_time);
    for (const ms of delta.milestones || []) {
      remoteMap.set(\`milestones/m-\${ms.id}-\${slugify(ms.title)}.json\`, ms.updated_at);
    }
    for (const mod of delta.modules || []) {
      const latestTaskTs = (mod.tasks || []).map((t) => t.updated_at || '').sort().at(-1) || '';
      remoteMap.set(\`modules/mod-\${mod.id}-\${slugify(mod.title)}.json\`, [mod.updated_at || '', latestTaskTs].sort().at(-1));
    }
  }

  for (const rel of files) {
    const full = path.join(COMMONS_DIR, rel);
    if (!fs.existsSync(full)) continue;
    const raw = fs.readFileSync(full, 'utf8');
    const hash = sha256(raw);
    const prev = state[rel];
    if (prev && prev.hash === hash) continue;

    const remoteTs = remoteMap.get(rel);
    if (prev && remoteTs && prev.remote_updated_at && remoteTs > prev.remote_updated_at) {
      console.error(\`CONFLICT on \${rel}: remote changed since last sync. Run pull first.\`);
      process.exitCode = 1;
      continue;
    }

    const data = JSON.parse(raw);
    if (rel === 'goal.json') {
      const updated = await api('PATCH', \`/goals/\${GOAL_ID}\`, {
        title: data.title, north_star: data.north_star, final_outcome: data.final_outcome,
        start_date: data.start_date, target_end_date: data.target_end_date,
        weekly_hours_budget: data.weekly_hours_budget, status: data.status, project_key: data.project_key
      });
      state[rel] = { hash, last_synced_at: new Date().toISOString(), remote_updated_at: updated.updated_at };
    } else if (rel.startsWith('milestones/')) {
      const updated = await api('PATCH', \`/milestones/\${data.id}\`, {
        title: data.title, status: data.status, start_date: data.start_date,
        due_date: data.due_date, retrospective_note: data.retrospective_note, sort_order: data.sort_order
      });
      state[rel] = { hash, last_synced_at: new Date().toISOString(), remote_updated_at: updated.updated_at };
    } else if (rel.startsWith('modules/')) {
      const updatedMod = await api('PATCH', \`/modules/\${data.id}\`, {
        title: data.title, description: data.description, status: data.status, sort_order: data.sort_order
      });
      for (const t of data.tasks || []) {
        if (!t.id) {
          const created = await api('POST', \`/goals/\${GOAL_ID}/tasks\`, {
            module_id: data.id, title: t.title, tag: t.tag, description: t.description,
            acceptance_note: t.acceptance_note, estimated_minutes: t.estimated_minutes, status: t.status
          });
          Object.assign(t, created);
        } else {
          const updatedTask = await api('PATCH', \`/tasks/\${t.id}\`, {
            title: t.title, tag: t.tag, description: t.description, acceptance_note: t.acceptance_note,
            status: t.status, estimated_minutes: t.estimated_minutes, actual_minutes: t.actual_minutes,
            resolution_note: t.resolution_note, external_ref: t.external_ref
          });
          Object.assign(t, updatedTask);
        }
      }
      const nextRaw = JSON.stringify(data, null, 2) + '\\n';
      fs.writeFileSync(full, nextRaw, 'utf8');
      const latestTaskTs = (data.tasks || []).map((t) => t.updated_at || '').sort().at(-1) || '';
      state[rel] = {
        hash: sha256(nextRaw),
        last_synced_at: new Date().toISOString(),
        remote_updated_at: [updatedMod.updated_at || '', latestTaskTs].sort().at(-1)
      };
    } else if (rel === 'dod.json') {
      for (const item of data) {
        if (!item.id) {
          const created = await api('POST', \`/goals/\${GOAL_ID}/dod\`, {
            milestone_id: item.milestone_id ?? null, criterion: item.criterion
          });
          Object.assign(item, created);
        } else {
          const updated = await api('PATCH', \`/dod/\${item.id}\`, {
            criterion: item.criterion, is_done: Boolean(item.is_done), sort_order: item.sort_order
          });
          Object.assign(item, updated);
        }
      }
      const nextRaw = JSON.stringify(data, null, 2) + '\\n';
      fs.writeFileSync(full, nextRaw, 'utf8');
      state[rel] = {
        hash: sha256(nextRaw),
        last_synced_at: new Date().toISOString(),
        remote_updated_at: data.map((d) => d.updated_at || '').sort().at(-1) || null
      };
    }
    console.log(\`Pushed \${rel}\`);
  }
  writeState(state);
}

const cmd = process.argv[2];
const fileIdx = process.argv.indexOf('--file');
const targetFile = fileIdx !== -1 ? process.argv[fileIdx + 1] : null;

if (cmd === 'pull') await pull();
else if (cmd === 'push') await push(targetFile);
else {
  console.error('Usage: node scripts/commons-sync.mjs <pull|push> [--file <path>]');
  process.exit(1);
}
`;
}

export function buildTaskAiPrompt(params: {
	task: Pick<GoalTask, 'id' | 'title' | 'tag' | 'description' | 'acceptance_note'>;
	goalId: number;
	projectKey?: string | null;
	goalTitle?: string | null;
	milestoneTitle?: string | null;
	moduleTitle?: string | null;
}): string {
	const { task, goalId } = params;
	const projectKey = params.projectKey?.trim() || '(unset)';
	const tag = task.tag ?? 'feature';
	const description = task.description?.trim() || '(none)';
	const acceptance = task.acceptance_note?.trim() || '(none)';
	const contextParts = [
		params.goalTitle?.trim(),
		params.milestoneTitle?.trim(),
		params.moduleTitle?.trim()
	].filter(Boolean);
	const contextLine = contextParts.length > 0 ? `\n- Context: ${contextParts.join(' / ')}` : '';

	return `Resolve Task #${task.id} (Goal #${goalId}, project: ${projectKey}):
- Title: ${task.title}
- Tag: ${tag}${contextLine}
- Description: ${description}
- Acceptance: ${acceptance}

Implement the changes and verify with the project's local typecheck and tests.
When verified, update Task #${task.id} in the local \`.commons/modules/\` cache (\`status: "done"\`, \`actual_minutes\`, \`resolution_note\`, \`external_ref\`). If blocked or checks fail, report the blocker.`;
}
