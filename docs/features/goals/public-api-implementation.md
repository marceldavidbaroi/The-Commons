# Goals Public API — Implementation Phases

Reference specification: [`docs/features/goals/public-api.md`](./public-api.md)

---

## Phase 1: Database Migration, Types & RPCs
**Goal:** Establish the schema, indexes, RLS, and Postgres token RPCs.

1. **Create incremental migration** `supabase/migrations/<timestamp>_goals_public_api.sql`:
   - Enable `pgcrypto` extension (in `extensions` schema if not already enabled).
   - `public.goals`: add `project_key text`, slug `CHECK` constraint, `UNIQUE (user_id, project_key) WHERE project_key IS NOT NULL`, and update `public.goal_summaries` view (`CREATE OR REPLACE VIEW`) to include `project_key`.
   - `public.goal_tasks`: add `description text`, `resolution_note text`, `external_ref text`, `source text not null default 'web'`, `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()` + `before update` trigger.
   - `public.definition_of_done_items`: add `is_done boolean not null default false`, `completed_at timestamptz`, `completed_by text check (completed_by in ('human', 'agent'))`.
   - `public.goal_api_tokens`: create table with `goal_id NOT NULL`, composite indexes `(user_id, created_at desc, id desc)` and `(goal_id)`, and owner RLS policies (`(select auth.uid()) = user_id`).
   - Postgres RPCs (`security definer`):
     - `public.provision_goal_api_token(p_goal_id, p_label, p_scope)`
     - `public.revoke_goal_api_token(p_token_id)`
2. **Regenerate & update TypeScript types:**
   - Run `pnpm types:db` to update `src/lib/types/database.types.ts`.
   - Update `src/lib/types/goals.ts` (`GoalSummary`, `GoalDetail`, `GoalTask`, `DefinitionOfDoneItem`, plus `GoalApiToken` type).
3. **Verification:** Apply migration locally and run SQL/RLS tests (`§9.1`, `§9.2`).

---

## Phase 2: Server Auth & Public API Routes (`/api/v1/...`)
**Goal:** Build the Cloudflare Pages server-side auth middleware/helper and all `/api/v1/*` endpoints.

1. **Server Supabase & Auth helper** (`src/lib/server/goal-api-auth.ts`):
   - Create service-role Supabase client reading `PUBLIC_SUPABASE_URL` and `$env/dynamic/private` `SUPABASE_SERVICE_ROLE_KEY`.
   - Implement `authenticateGoalToken(request, requiredScope)`:
     - Parse `Authorization: Bearer tc_goal_...`, compute SHA-256 hex digest via Web Crypto (`crypto.subtle.digest`).
     - Look up `goal_api_tokens` by `token_hash`; reject revoked/expired tokens (`401`) and insufficient scope (`403`).
     - Throttled `last_used_at` update (only write if `null` or > 5 minutes old).
   - Implement shared JSON response/error helpers (`{ error: { code, message } }`).
2. **Goal & Hierarchy Read/Update Endpoints:**
   - `src/routes/api/v1/goals/+server.ts`: `GET` with keyset cursor pagination (`cursor`, `limit` default `20`, `next_cursor`, `has_more`).
   - `src/routes/api/v1/goals/[goalId]/+server.ts`: `GET` (nested `milestones -> modules -> tasks`, excluding `'cut'` by default) and `PATCH` (update goal details).
3. **Milestone, Module, DoD & Task CRUD Endpoints:**
   - `src/routes/api/v1/goals/[goalId]/milestones/+server.ts` (`POST`) & `src/routes/api/v1/milestones/[milestoneId]/+server.ts` (`PATCH`, `DELETE`).
   - `src/routes/api/v1/goals/[goalId]/modules/+server.ts` (`POST`) & `src/routes/api/v1/modules/[moduleId]/+server.ts` (`PATCH`, `DELETE`).
   - `src/routes/api/v1/goals/[goalId]/dod/+server.ts` (`POST`) & `src/routes/api/v1/dod/[dodId]/+server.ts` (`PATCH`, `DELETE`).
   - `src/routes/api/v1/goals/[goalId]/tasks/+server.ts` (`POST`) & `src/routes/api/v1/tasks/[taskId]/+server.ts` (`PATCH`, `DELETE` soft-cut).
4. **Cloudflare & Local Env Setup:**
   - Add `SUPABASE_SERVICE_ROLE_KEY` to `.dev.vars` locally and Cloudflare Pages Secrets in production.
   - Configure Cloudflare WAF Rate Limiting rule on `/api/v1/*`.
5. **Verification:** Vitest suite covering auth, scope, cross-goal isolation, and all CRUD endpoints (`§9.3`).

---

## Phase 3: Service Layer & Store Updates (SPA)
**Goal:** Wire new fields and token RPCs into the SvelteKit SPA without breaking existing zero-refetch patterns.

1. **Service layer** (`src/lib/services/goals-service.ts` or `goal-tokens-service.ts`):
   - Update explicit column selectors (`GOAL_SUMMARY_COLS`, `GOAL_DETAIL_COLS`, `TASK_COLS`, `DOD_COLS`) for `project_key`, `description`, `resolution_note`, `external_ref`, `source`, `is_done`, `completed_at`, `completed_by`.
   - Add `fetchGoalApiTokens(goalId)`, `provisionGoalApiToken(goalId, label, scope)`, `revokeGoalApiToken(tokenId)`.
2. **Store layer** (`src/lib/state/goals.svelte.ts`):
   - Support `project_key` in create/update flows, `description` on tasks, and `is_done` toggling (`completed_by = 'human'`) on DoD items with in-place state updates.

---

## Phase 4: UI — Access Tokens Page, Prompts & Task/DoD Enhancements
**Goal:** Implement the user-facing flows in The Commons UI.

1. **Goal Create & Detail Entry:**
   - Update `src/lib/components/goals/CreateGoalDialog.svelte` with auto-suggested, editable `project_key`.
   - Add **Access Tokens** button/link on `src/routes/(app)/goal/[id]/+page.svelte` navigating to `/goal/[id]/tokens`.
2. **Project Access Tokens Page** (`src/routes/(app)/goal/[id]/tokens/+page.svelte`):
   - Editable `project_key` field.
   - Active tokens list (`label`, `token_prefix`, `scope`, `last_used_at`, `created_at`) with per-key **Revoke** button.
   - **Generate New Key** modal/form + **One-Time Reveal** banner with copyable `.env` snippet (`THE_COMMONS_API_URL` auto-filled from `window.location.origin + '/api/v1'`).
   - **Copy Setup Prompt** button generating the secret-free rule/skill bootstrapper (`§7.3`).
3. **Task & DoD UI Updates:**
   - Add `Description` textarea to task create/edit and render `description`, `resolution_note`, `external_ref`, and `API` badge (`source === 'api'`) in task detail.
   - Add **Copy AI Prompt** button on tasks (`§7.4`).
   - Add interactive checkbox on `definition_of_done_items` to mark `is_done` (`completed_by = 'human'`), displaying whether completed by human or agent.
4. **Verification:** Run UI tests (`§9.4`), `pnpm check`, and `pnpm build` (Cloudflare adapter).

---

## Phase 5: End-to-End Smoke Test (External Repo)
**Goal:** Validate the full cross-project workflow against a real target repository.

1. Create a Goal in The Commons, open `/goal/[id]/tokens`, generate a token, and copy `.env` + **Setup Prompt**.
2. Paste into a target repo, let the AI agent create its skill/rule, fetch the goal, create a milestone/module/task, mark `in_progress` → `done`, and toggle a DoD item.
3. Confirm updates, `API` badge, `resolution_note`, `external_ref`, and `last_used_at` appear accurately in The Commons UI.
