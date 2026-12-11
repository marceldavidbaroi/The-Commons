# Goals Public API & Connection Code System

## 1. Overview & Purpose

The Goals Public API allows external codebases (and AI coding agents working inside them) to connect to **The Commons** using an auto-generated, scoped **Connection Code** (secure communication key), read open goals/milestones/tasks, create new issues with full descriptions, and update task status and resolution details as work is completed.

### Problem It Solves
- **Single Source of Truth:** Issues and tasks are tracked in The Commons instead of drifting across scattered markdown notes or TODOs.
- **Cross-Project AI Resolution:** An AI agent in another repository (e.g., `brandwala-wholesale-quasar-v2`) can fetch tasks scoped to that project, analyze `title` + `description` + `acceptance_note`, implement fixes in code, and report status + verification notes back to The Commons.
- **No Browser Session Required:** External scripts, CLIs, or MCP servers authenticate via a scoped API token instead of a Supabase user JWT.

---

## 2. Architecture

Because The Commons runs on **SvelteKit + Cloudflare Pages** (`@sveltejs/adapter-cloudflare`) and existing `goals` tables enforce RLS via `auth.uid() = user_id`:

1. **Public HTTP API** lives in The Commons under `src/routes/api/v1/.../+server.ts` (runs on Cloudflare Pages Functions).
2. **Authentication** uses a `Bearer` Connection Code (`tc_goal_...`), hashed with SHA-256 and verified against `public.goal_api_tokens`.
3. **Database Access (Public API)** on server routes reads `SUPABASE_SERVICE_ROLE_KEY` via `$env/dynamic/private` (configured as a Cloudflare Pages secret and in `.dev.vars` locally) alongside `PUBLIC_SUPABASE_URL`, and strictly enforces the token's `user_id` and `goal_id` scope in the handler before reading or mutating any row.
4. **Token Provisioning (UI):** Because the UI is a Pure SPA (`ssr = false`), the browser calls `security definer` Postgres RPCs (`provision_goal_api_token`, `revoke_goal_api_token`) via the logged-in user's Supabase session (`auth.uid()`).

---

## 3. Project Key & Auto-Generated Secure Communication Key

### Project Key (`goals.project_key`)
- Every Goal that connects to an external codebase stores a `project_key` (e.g. `brandwala-wholesale-quasar-v2`).
- When creating a Goal in the UI, `project_key` is auto-suggested (slugified from the Goal title, e.g. `"Preorder Z v1"` → `"preorder-z-v1"`) and can be edited to match the target repository name.

### Auto-Generated & On-Demand Access Tokens
- **Flow:**
  1. User creates a Goal (project) in The Commons UI (with an auto-suggested or custom `project_key`).
  2. Inside the Goal Detail page, an **Access Tokens** button navigates to the dedicated tokens page (`/goal/[id]/tokens`).
  3. On that page, the user clicks **Generate New Token** (with optional `label` and `scope`: `read_write` or `read`), which calls `supabase.rpc('provision_goal_api_token', ...)` (`pgcrypto` `gen_random_bytes(32)` encoded as `base64url`, prefixed with `tc_goal_`).
- **One-Time Reveal & Hash Storage:**
  - The raw key is returned **once** by the RPC and shown immediately in a one-time reveal banner/modal with a **Copy** button and `.env` snippet so the user can paste it into the target project's `.env`.
  - Only the **SHA-256 hex digest** (`token_hash`) and 12-character **display prefix** (`token_prefix`, e.g. `tc_goal_8fK2`) are stored in `public.goal_api_tokens`.
- **Multiple Keys & Per-Key Revocation:** Multiple active keys can coexist per Goal (just like GitHub/Stripe/Supabase API keys). Generating a new key leaves existing keys active until the user explicitly clicks **Revoke** on a specific key (`revoked_at = now()`).

---

## 4. Schema Additions

Builds on `supabase/migrations/20271120020000_create_goals_schema.sql`.

### 4.1 `public.goals` (Store Project Key)
| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `project_key` | `text` | Nullable. Slug/repo identifier (`^[a-z0-9]+(?:-[a-z0-9]+)*$`, e.g. `brandwala-wholesale-quasar-v2`) |

- Unique index: `UNIQUE (user_id, project_key)` where `project_key is not null`.
- Update `public.goal_summaries` view (`CREATE OR REPLACE VIEW`) to include `g.project_key`.

### 4.2 `public.goal_tasks` (Add `description`, Timestamps & AI Resolution Context)
| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `description` | `text` | Nullable. Detailed issue context, repro steps, error logs, or target file paths |
| `resolution_note` | `text` | Nullable. Summary of changes made and checks/tests passed |
| `external_ref` | `text` | Nullable. Commit SHA, branch name, or PR URL |
| `source` | `text` | `not null default 'web'` (`'web' \| 'api'`) |
| `created_at` | `timestamptz` | `not null default now()` |
| `updated_at` | `timestamptz` | `not null default now()` (auto-updated via `before update` trigger) |

### 4.3 `public.definition_of_done_items` (Markable by Human or Agent)
| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `is_done` | `boolean` | `not null default false` |
| `completed_at` | `timestamptz` | Nullable (set when `is_done = true`, cleared when `false`) |
| `completed_by` | `text` | Nullable (`'human' \| 'agent'`) |

### 4.4 `public.goal_api_tokens` (Secure Communication Keys)
| Column | Type | Constraints / Notes |
| --- | --- | --- |
| `id` | `bigint` | PK, `generated always as identity` |
| `user_id` | `uuid` | FK → `auth.users(id) on delete cascade`, `not null` |
| `goal_id` | `bigint` | FK → `public.goals(id) on delete cascade`, `not null` (strictly 1 goal per token) |
| `project_key` | `text` | Nullable (snapshot/label from goal) |
| `label` | `text` | `not null` (e.g. `"Auto-generated project key"`) |
| `token_prefix` | `text` | `not null` (first 12 chars for UI display) |
| `token_hash` | `text` | `not null unique` (SHA-256 hex digest) |
| `scope` | `text` | `not null default 'read_write'` (`'read' \| 'read_write'`) |
| `last_used_at` | `timestamptz` | Nullable |
| `expires_at` | `timestamptz` | Nullable |
| `revoked_at` | `timestamptz` | Nullable |
| `created_at` | `timestamptz` | `not null default now()` |

- Composite indexes: `(user_id, created_at desc, id desc)` and `(goal_id)`.
- RLS on `goal_api_tokens`: standard owner policies (`(select auth.uid()) = user_id`) so users manage/revoke their own keys in the UI.

### 4.5 Postgres RPCs (Token Provisioning & Revocation)
- `public.provision_goal_api_token(p_goal_id bigint, p_label text default 'Auto-generated project key', p_scope text default 'read_write')` → returns `{ id, token, token_prefix, label, scope, created_at }`:
  - `security definer`, verifies `exists (select 1 from public.goals where id = p_goal_id and user_id = auth.uid())`.
  - Generates `tc_goal_` + `base64url(gen_random_bytes(32))`, hashes with `encode(digest(..., 'sha256'), 'hex')`, inserts into `goal_api_tokens` (leaving existing active keys intact), and returns the raw `token` once.
- `public.revoke_goal_api_token(p_token_id bigint)`:
  - Verifies `user_id = auth.uid()` on `goal_api_tokens` and sets `revoked_at = now()` for that specific `p_token_id` only.

---

## 5. Public API Contract (`/api/v1/...`)

All endpoints require:
```http
Authorization: Bearer tc_goal_<token>
Content-Type: application/json
```
- **Error Envelope:** Non-2xx responses (`400`, `401`, `403`, `404`, `409`, `422`) return `{ "error": { "code": "<string>", "message": "<string>" } }`.
- **Long-Form Text Format:** All long-form text fields (`goals.north_star`, `goals.final_outcome`, `milestones.retrospective_note`, `goal_modules.description`, `dod_items.criterion`, and `goal_tasks.{description, acceptance_note, resolution_note}`) use **GitHub-Flavored Markdown (GFM)** (including ```` ```mermaid ```` blocks for `flowchart`, `sequenceDiagram`, and `stateDiagram-v2`, never raw HTML) across `/api/v1/*`, `.commons/*.json`, and the Goals UI.
- **`last_used_at` Tracking:** Updated on authenticated requests, throttled to once every 5 minutes per token to avoid unnecessary DB writes on reads.

### 5.1 `GET /api/v1/goals`
Lists goals accessible to the token (filtered by `user_id` and token's `goal_id`), using keyset cursor pagination.
- **Query Params:** `status` (optional: `draft | active | completed | archived`), `project_key` (optional), `cursor` (optional base64 `{ created_at, id }`), `limit` (optional, default `20`, max `50`).
- **Response:** `{ "items": GoalSummary[], "next_cursor": string | null, "has_more": boolean }`.

### 5.2 `GET /api/v1/goals/[goalId]`
Returns full goal detail, milestones, `definition_of_done_items`, modules, and tasks (including `description`, `resolution_note`, `external_ref`, `source`).
- **Query Params:** `task_status` (optional comma-separated filter, e.g. `todo,in_progress`). When omitted, excludes `'cut'` tasks by default.
- **Response:** `GoalDetail` with nested `milestones` → `modules` → `tasks`.

### 5.2a `GET /api/v1/goals/[goalId]/sync`
Returns only records changed since `since` (ISO-8601 timestamp) for lightweight file-wise delta sync.
- **Query Params:** `since` (optional ISO-8601 timestamp; when omitted, returns the full initial snapshot).
- **Response:** `{ "server_time": string, "since": string | null, "goal": GoalDetail | null, "dod_items": DefinitionOfDoneItem[] | null, "milestones": MilestoneSummary[], "modules": GoalModuleWithTasks[] }`.
  - Unchanged `goal` / `dod_items` return `null`; unchanged `milestones` / `modules` are omitted (`[]`). If any task in a module changed (`task.updated_at > since`), that module is included with its non-cut tasks.

### 5.3 `PATCH /api/v1/goals/[goalId]`
Updates details of the goal scoped to the token (Goal creation via API is **not** allowed; goals are created in The Commons UI). Requires `read_write` scope.
- **Body (all fields optional):**
  `{ "title", "north_star", "final_outcome", "start_date", "target_end_date", "weekly_hours_budget", "status", "project_key" }`
- **Validation:** `status` in `'draft' | 'active' | 'completed' | 'archived'`; `project_key` matches slug regex and remains unique per user.

### 5.4 `POST /api/v1/goals/[goalId]/milestones`, `PATCH` & `DELETE /api/v1/milestones/[milestoneId]`
Full CRUD for milestones (main features/releases) belonging to `[goalId]`. Requires `read_write` scope.
- **`POST` Body:** `{ "title": "Preorder Z v1", "start_date": "2026-12-12", "due_date": "2026-12-30", "status": "in_progress" }` (auto-assigns `sort_order = max(sort_order) + 1`).
- **`PATCH` Body (all optional):** `{ "title", "sort_order", "start_date", "due_date", "status", "retrospective_note" }`. Sets `passed_at = now()` when `status` transitions to `'passed'`, and clears `passed_at` otherwise.
- **`DELETE /api/v1/milestones/[milestoneId]`:** Deletes the milestone (verifying it belongs to token's `goal_id`).

### 5.5 `POST /api/v1/goals/[goalId]/modules`, `PATCH` & `DELETE /api/v1/modules/[moduleId]`
Full CRUD for modules (core sections inside a milestone) belonging to `[goalId]`. Requires `read_write` scope.
- **`POST` Body:** `{ "milestone_id": 5, "title": "Bug Fixes", "description": "Optional module scope", "status": "in_progress" }`
- **`PATCH` Body (all optional):** `{ "title", "description", "sort_order", "status" }`.
- **`DELETE /api/v1/modules/[moduleId]`:** Deletes the module (verifying it belongs to token's `goal_id`).
- **Validation:** `milestone_id` must belong to `[goalId]`; `POST` auto-assigns `sort_order = max(sort_order) + 1` within that milestone.

### 5.6 `POST /api/v1/goals/[goalId]/dod`, `PATCH` & `DELETE /api/v1/dod/[dodId]`
Full CRUD for Definition of Done items (goal-level or milestone-level). Both humans (UI) and AI agents (API) can mark items done once tasks are completed. Requires `read_write` scope.
- **`POST` Body:** `{ "milestone_id": 5, "criterion": "All preorder validation unit tests pass" }` (`milestone_id` optional/null for goal-level DoD; auto-assigns `sort_order = max(sort_order) + 1`).
- **`PATCH` Body (all optional):** `{ "criterion", "milestone_id", "sort_order", "is_done" }`. When `is_done` becomes `true`, sets `completed_at = now()` and `completed_by = 'agent'` (or `'human'` in UI); when `false`, clears both.
- **`DELETE /api/v1/dod/[dodId]`:** Deletes the DoD item (verifying it belongs to token's `goal_id`).

### 5.7 `POST /api/v1/goals/[goalId]/tasks`
Creates a new task under a module belonging to `[goalId]`. Requires `read_write` scope.
- **Body:**
  ```json
  {
    "module_id": 12,
    "title": "Fix preorder Z quantity validation",
    "description": "Negative qty allowed when editing draft order in PreorderForm.vue",
    "acceptance_note": "Unit test + vue-tsc pass",
    "estimated_minutes": 60,
    "due_date": "2026-12-15",
    "status": "todo"
  }
  ```
- **Validation:** `module_id` must belong to `[goalId]`; `estimated_minutes` between `15` and `240` (default `60`); `status` optional (`'todo' | 'in_progress'`, default `'todo'`); auto-assigns `sort_order = max(sort_order) + 1` within the module; sets `source = 'api'`.

### 5.8 `PATCH /api/v1/tasks/[taskId]`
Updates an existing task (verifying task → module → milestone → goal matches token `goal_id`). Requires `read_write` scope.
- **Body (all fields optional):**
  ```json
  {
    "title": "...",
    "description": "...",
    "acceptance_note": "...",
    "status": "done",
    "estimated_minutes": 60,
    "actual_minutes": 45,
    "due_date": "2026-12-15",
    "module_id": 12,
    "sort_order": 2,
    "resolution_note": "Added min=1 guard and Vitest spec in preorder.test.ts",
    "external_ref": "commit:a1b2c3d"
  }
  ```
- **Validation & Behavior:**
  - `actual_minutes >= 0`; `estimated_minutes` between `15` and `240`; if `module_id` is changed, target module must belong to the same `goal_id`.
  - Automatically sets `completed_at = now()` when `status` transitions to `'done'`, and clears `completed_at` (`null`) when set to `'todo'`, `'in_progress'`, or `'cut'`.

### 5.9 `DELETE /api/v1/tasks/[taskId]`
Safely removes a task from active work. Requires `read_write` scope.
- **Behavior (Soft Cut Only):** Always sets `status = 'cut'` and `completed_at = null` instead of deleting the row, preserving task history and preventing accidental data loss by AI agents.

---

## 6. UI Specification in The Commons

### 6.1 Goal Create / Edit & Detail Entry
- Add **`Project Key`** input (`project_key`), auto-populated as a URL-safe slug from `title` until manually edited.
- On the **Goal Detail** page (`/goal/[id]`), display an **Access Tokens** button/link in the header that navigates to `/goal/[id]/tokens`.
- Archived goals (`status === 'archived'`) can be permanently deleted from `/goals` or `/goal/[id]` via a typed confirmation dialog (`DeleteGoalDialog`).

### 6.2 Project Access Tokens Page (`/goal/[id]/tokens`)
- Displays `project_key` (editable) and a **Copy Setup Prompt** button (secret-free prompt to bootstrap the target repo).
- Lists all active keys for this goal with `label`, `token_prefix` (e.g. `tc_goal_8fK2••••`), `scope`, `last_used_at`, and `created_at`.
- **One-Time Reveal Banner/Modal:** Shown immediately after clicking **Generate New Key**, displaying the raw `tc_goal_...` token once with a **Copy** button and ready-to-paste `.env` snippet (`THE_COMMONS_API_URL` auto-filled from `window.location.origin + '/api/v1'`).
- Actions:
  - **Generate New Key:** Opens a compact form/modal (`label`, `scope`: `read_write` | `read`), calls `provision_goal_api_token`, keeps existing keys active, and reveals the new key once.
  - **Revoke (per key):** Immediately sets `revoked_at = now()` on that specific key without affecting other active keys or the Goal.
  - **Copy Setup Prompt:** Copies a complete, secret-free setup prompt containing the API URL, `project_key`, `goal_id`, all endpoint contracts, and instructions for the target repo's AI agent to add a rule or skill (e.g. `.agents/skills/commons-goals/SKILL.md` or `AGENTS.md`).

### 6.3 Task Create / Edit & Detail Drawer
- **`Description` textarea** (`goal_tasks.description`) placed below `title` for detailed issue context, repro steps, or file paths.
- **Task Detail View:**
  - Renders `description`, `acceptance_note`, `resolution_note`, and `external_ref`.
  - Displays a subtle `API` badge when `source === 'api'`.
  - **Copy AI Prompt** button: Copies a ready-to-run prompt containing the task ID, `title`, `description` (or `(none)` if null), `acceptance_note` (or `(none)` if null), and API update instructions for an AI agent in the target repo.

---

## 7. External Project Integration Pattern

In any target repository (e.g. `brandwala-wholesale-quasar-v2`):

1. **Gitignored `.env`:**
   ```env
   THE_COMMONS_API_URL=https://<the-commons-domain>/api/v1
   THE_COMMONS_PROJECT_KEY=brandwala-wholesale-quasar-v2
   THE_COMMONS_GOAL_TOKEN=tc_goal_...
   ```
2. **Optional `.the-commons.json` (committed, non-secret):**
   ```json
   {
     "project_key": "brandwala-wholesale-quasar-v2",
     "goal_id": 1
   }
   ```
3. **Generated Setup Prompt (Rule / Skill Bootstrapper):**
   Clicking **Copy Setup Prompt** on `/goal/[id]/tokens` copies a self-contained, secret-free prompt to paste into the AI agent of the target repository so it can configure `.env` and create a permanent rule or skill (`.agents/skills/commons-goals/SKILL.md` or `AGENTS.md`):
   ```markdown
   Set up The Commons Goal & Task Sync for this repository:

   1. Environment (never commit secrets):
      - Ensure `.env` and `.commons/.sync-state.json` are in `.gitignore`.
      - Commit `.commons/` (`goal.json`, `dod.json`, `milestones/*.json`, `modules/*.json`) to git for future reference.
      - Verify/add in `.env`:
        THE_COMMONS_API_URL=https://<the-commons-domain>/api/v1
        THE_COMMONS_PROJECT_KEY=<project_key>
        THE_COMMONS_GOAL_TOKEN=<paste-your-tc_goal_-token>

   2. Local Workspace Cache & File-Wise Sync (`.commons/`):
      - Maintain `.commons/` (`goal.json`, `dod.json`, `milestones/m-<id>-<slug>.json`, `modules/mod-<id>-<slug>.json`) and gitignore `.commons/.sync-state.json`.
      - **Enforce Delta Pull:** Always call `GET $THE_COMMONS_API_URL/goals/<goalId>/sync?since=<last_sync_at>` so only changed files are downloaded and updated.
      - Sync file-wise on push using SHA-256 `hash` + `updated_at` (abort & warn on conflict).

   3. Add a project rule or skill (e.g. `.agents/skills/commons-goals/SKILL.md` or `AGENTS.md`) with these instructions:
      - **Plain, Human-Understandable English (Mandatory):** Write `north_star`, `final_outcome`, titles, `description`, `acceptance_note`, `resolution_note`, `retrospective_note`, and DoD criteria in clear, everyday English for non-technical end users (avoid developer jargon, raw file paths, or symbol names; put commit SHAs/branches in `external_ref` only).
      - **GitHub-Flavored Markdown (GFM) & Mermaid Format (Mandatory):** Write all long-form fields (`goals.north_star`, `goals.final_outcome`, `milestones.retrospective_note`, `modules.description`, `dod_items.criterion`, and `tasks.{description, acceptance_note, resolution_note}`) in clean **GitHub-Flavored Markdown (GFM)** (including ```` ```mermaid ```` blocks for `flowchart`, `sequenceDiagram`, and `stateDiagram-v2`) — never raw HTML. Scope Milestone DoD items with `milestone_id` (or `null` for Goal-level DoD).
      - Auth header: `Authorization: Bearer $THE_COMMONS_GOAL_TOKEN` (`Content-Type: application/json`)
      - Goal ID: `<goalId>` (cannot create new goals via API; can update goal details and create/update milestones, modules, and tasks).
      - Endpoints & Workflow:
        - Inspect open work: `GET $THE_COMMONS_API_URL/goals/<goalId>?task_status=todo,in_progress`
        - Update goal details: `PATCH $THE_COMMONS_API_URL/goals/<goalId>`
        - Create / update / delete milestone (main feature): `POST $THE_COMMONS_API_URL/goals/<goalId>/milestones`, `PATCH` / `DELETE $THE_COMMONS_API_URL/milestones/{milestoneId}`
        - Create / update / delete module (core section): `POST $THE_COMMONS_API_URL/goals/<goalId>/modules`, `PATCH` / `DELETE $THE_COMMONS_API_URL/modules/{moduleId}`
        - Create / update / mark done / delete Definition of Done: `POST $THE_COMMONS_API_URL/goals/<goalId>/dod`, `PATCH` / `DELETE $THE_COMMONS_API_URL/dod/{dodId}` (mark `is_done: true` when related tasks are done)
        - Create task: `POST $THE_COMMONS_API_URL/goals/<goalId>/tasks` with `{ "module_id": <int>, "title": "...", "description": "...", "acceptance_note": "...", "estimated_minutes": 60 }`
        - Claim task before coding: `PATCH $THE_COMMONS_API_URL/tasks/{taskId}` with `{ "status": "in_progress" }`
        - Complete task after tests/typecheck pass: `PATCH $THE_COMMONS_API_URL/tasks/{taskId}` with `{ "status": "done", "actual_minutes": <int>, "resolution_note": "<changes + checks passed>", "external_ref": "<commit/branch>" }`
        - Drop task (soft-cut only): `DELETE $THE_COMMONS_API_URL/tasks/{taskId}`
   ```

4. **Generated Per-Task Prompt (One-Shot):**
   Clicking **Copy AI Prompt** on any task in The Commons copies:
   ```text
   Resolve Task #<taskId> from The Commons (Goal #<goalId>, project: <project_key>):
   - Title: <title>
   - Description: <description>
   - Acceptance: <acceptance_note>

   Use THE_COMMONS_API_URL and THE_COMMONS_GOAL_TOKEN from .env:
   1. Mark it in_progress via PATCH /tasks/<taskId>.
   2. Implement the fix/feature and verify with local tests/typecheck.
   3. Mark it done via PATCH /tasks/<taskId> with actual_minutes, resolution_note (clean GitHub-Flavored Markdown, no raw HTML), and external_ref.
   ```

### 7.5 Local Workspace Cache & File-Wise Sync (`.commons/`)

To minimize LLM token usage and HTTP round-trips during active development, target repositories can maintain a local `.commons/` folder and sync file-wise on demand instead of calling `/api/v1/*` on every task transition:

- **Folder Layout:**
  ```text
  .commons/
    goal.json                 # goal metadata + project_key
    dod.json                  # definition of done items
    milestones/
      m-<id>-<slug>.json      # milestone metadata
    modules/
      mod-<id>-<slug>.json    # module + its tasks
    .sync-state.json          # { [filePath]: { hash, last_synced_at, remote_updated_at } }
  ```
- **File-Wise Change Detection (`hash` + `updated_at`):**
  - Relying solely on OS `mtime` breaks on `git checkout` or `git pull`. Instead, `.sync-state.json` stores each file's SHA-256 `hash`, `last_synced_at`, and `remote_updated_at`.
  - **Push (`sync push` / `sync push --file <path>`):** Hashes each local file and only sends `POST`/`PATCH` for files whose hash differs from `.sync-state.json`.
  - **Pull (`sync pull`):** Calls `GET /api/v1/goals/[goalId]/sync?since=<last_sync_at>` so only records with `updated_at > since` are downloaded and written.
- **Design Decisions:**
  - **Format & Granularity:** JSON (`.json`) files, with per-module granularity (`modules/mod-<id>-<slug>.json` containing the module and its tasks).
  - **Git Tracking:** Commit `.commons/` (`goal.json`, `dod.json`, `milestones/*.json`, `modules/*.json`) to git for future use cases; gitignore only `.commons/.sync-state.json` (per-machine sync metadata).
  - **Conflict Handling:** Abort & warn if both the local file (hash changed) and remote record (`remote.updated_at > last_synced_at`) changed since the last sync.
- **Schema & Tooling:** All 5 goal tables (`goals`, `milestones`, `goal_modules`, `goal_tasks`, `definition_of_done_items`) include `updated_at` triggers; `/goal/[id]/tokens` provides a **Copy Sync Script** button (`scripts/commons-sync.mjs`) supporting `pull`, `push`, and `push --file <path>`.

---

## 8. Security & Guardrails

- **Never store plaintext tokens:** Hash with SHA-256 before DB insert/lookup.
- **Strict scope checks:** Every endpoint verifies the target `goal_id` / `project_key` / `user_id` against the token's scope before returning or mutating data.
- **No `DELETE` destruction by default:** AI agents default to `status = 'cut'` so work history is never lost.
- **CORS & Rate Limiting:** Restrict or disable browser CORS if only server/CLI/MCP clients call `/api/v1/*`, and configure a Cloudflare WAF Rate Limiting rule on `/api/v1/*` for failed auth attempts.

---

## 9. Test Cases

### 9.1 Database & RLS Tests
1. **Schema integrity:** `goals.project_key`, `goal_tasks.description`, `goal_tasks.resolution_note`, `goal_tasks.external_ref`, `goal_tasks.source`, and `goal_api_tokens` exist with expected constraints and defaults (`source = 'web'`, `scope = 'read_write'`).
2. **Unique token hash:** Inserting duplicate `token_hash` into `goal_api_tokens` fails.
3. **RLS isolation:** User A cannot `SELECT`, `UPDATE`, or `DELETE` User B's `goal_api_tokens` rows.

### 9.2 Token Provisioning & Revocation Tests (Vitest)
1. **On-demand token generation:** Calling `provision_goal_api_token` for an owned goal creates an active `goal_api_tokens` row, returns the raw `tc_goal_...` key once, and stores only `token_hash` (not the raw key) in the DB; non-owners are rejected.
2. **Generating additional keys & per-key revocation:** Calling `provision_goal_api_token` a second time creates a second active key without revoking the first; calling `revoke_goal_api_token` revokes only the targeted `token_id` (returning `401` for that token while other active keys still work).
3. **Revocation & Expiry:** Revoked (`revoked_at IS NOT NULL`) or expired (`expires_at < now()`) tokens return `401 Unauthorized`.

### 9.3 Public API Endpoint Tests (Vitest)
1. **Auth failures:** Missing `Authorization` header or malformed Bearer token returns `401`.
2. **Scope enforcement (`read` vs `read_write`):** A `read` token succeeds on `GET /api/v1/goals` and `GET /api/v1/goals/[goalId]`, but returns `403` on `POST`, `PATCH`, and `DELETE`.
3. **Cross-goal / cross-project isolation:** A token scoped to `goal_id = 1` (or `project_key = 'proj-a'`) cannot read `goal_id = 2` or mutate tasks belonging to `goal_id = 2` (returns `403` or `404`).
4. **Goal, Milestone, Module & DoD CRUD:**
   - `POST /api/v1/goals` is not exposed (`404`/`405`).
   - `PATCH /api/v1/goals/[goalId]` updates allowed goal fields and rejects duplicate `project_key`.
   - `POST /api/v1/goals/[goalId]/milestones`, `PATCH` & `DELETE /api/v1/milestones/[milestoneId]` create, update (managing `passed_at`), and delete milestones within `[goalId]`.
   - `POST /api/v1/goals/[goalId]/modules`, `PATCH` & `DELETE /api/v1/modules/[moduleId]` create, update, and delete modules within `[goalId]`.
   - `POST /api/v1/goals/[goalId]/dod`, `PATCH` & `DELETE /api/v1/dod/[dodId]` create, mark `is_done` (`completed_at`, `completed_by = 'agent'`), and delete DoD items within `[goalId]`.
5. **Create task (`POST /api/v1/goals/[goalId]/tasks`):**
   - Valid payload creates task with `source = 'api'` and `description` persisted.
   - `module_id` from a different goal is rejected (`400` / `403`).
   - `estimated_minutes` outside `15..240` is rejected (`400`).
6. **Update task (`PATCH /api/v1/tasks/[taskId]`):**
   - Updating `status` to `'done'` sets `completed_at` and persists `actual_minutes`, `resolution_note`, `external_ref`, and `description`.
   - Reopening from `'done'` to `'in_progress'` clears `completed_at`.
7. **Delete task (`DELETE /api/v1/tasks/[taskId]`):**
   - Sets `status = 'cut'` instead of deleting the row from `goal_tasks`.
   - Updates `last_used_at` on the token after a successful request.

### 9.4 UI Tests
1. **Goal creation & navigation:** Entering a title auto-suggests `project_key`; Goal Detail displays the **Access Tokens** button linking to `/goal/[id]/tokens`.
2. **Access Tokens page (`/goal/[id]/tokens`):** Clicking **Generate New Key** shows the raw token once with a copyable `.env` snippet and adds the prefix to the active keys list; clicking **Revoke** disables only that key.
3. **Copy Setup Prompt & Task Prompt:** Clicking **Copy Setup Prompt** copies the secret-free setup + rule/skill prompt without leaking any raw token; clicking **Copy AI Prompt** on a task copies its `taskId`, `title`, `description`, and `acceptance_note`.
4. **Task `description` UI:** Creating/editing a task saves `description` and renders it in the task detail drawer; tasks with `source = 'api'` show the `API` badge.
