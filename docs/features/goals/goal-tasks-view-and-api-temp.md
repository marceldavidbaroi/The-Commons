# Temp Spec: All Goal Tasks View & Cursor-Paginated Filterable API

> **Status:** Temporary Draft / Planning Document  
> **Scope:** Cross-Goal Tasks View (with Goal, Milestone & Module badges) + Cursor-Paginated, Multi-Filter, Searchable Tasks API

---

## 1. Problem & User Goal

Currently, `goal_tasks` are only visible nested inside a single Milestone's `GoalModuleCard` list (`/goal/[id]/milestone/[milestoneId]`). When working across multiple goals, milestones, and modules, there is no unified view to inspect, search, or filter all goal tasks in one place.

### What We Need
1. **All Goal Tasks View (`/goals/tasks`)**:
   - Displays all `goal_tasks` across the user's goals in a flat, high-density, filterable list (also supports pre-filtering via `?goal_id=<id>` from a specific Goal page).
   - Each task row showcases **Goal** (when viewing across goals), **Milestone**, and **Module** badges alongside task status, tag, estimate/due date, and `API` source badge.
   - Clicking a task opens `TaskDetailDrawer` for editing/inspection; primary CTA opens inline task creation (picking target Goal → Milestone → Module).
2. **Cursor-Paginated, Multi-Filter & Searchable API**:
   - `GET /api/v1/tasks` (and `GET /api/v1/goals/[goalId]/tasks`) for the Public API, plus matching SPA service (`fetchGoalTasksPage` in `src/lib/services/goals-service.ts`).
   - Supports keyset cursor pagination (`limit=20` default, max `50`), text search (`q`), and combinable multi-filters (`goal_id`, `milestone_id`, `module_id`, `status`, `tag`, `source`, due date range).

---

## 2. Data Model & Indexing

Existing hierarchy in `src/lib/types/database.types.ts`:
```
goals (id)
 └── milestones (id, goal_id, title, status, sort_order)
      └── goal_modules (id, milestone_id, title, status, sort_order)
           └── goal_tasks (id, module_id, title, description, status, tag, source, due_date, estimated_minutes, created_at, updated_at, ...)
```

### Recommended Query Layer: Postgres View (`goal_tasks_with_context`)
Because `goal_tasks` does not store `goal_id` or `milestone_id` directly, joining through `goal_modules` and `milestones` in a `security_invoker = true` Postgres view simplifies keyset pagination, multi-column filtering, and search for both the SPA and `/api/v1`:

```sql
create or replace view public.goal_tasks_with_context
with (security_invoker = true) as
select
  t.id,
  t.module_id,
  m.title as module_title,
  m.status as module_status,
  m.milestone_id,
  ms.title as milestone_title,
  ms.status as milestone_status,
  ms.goal_id,
  g.title as goal_title,
  g.project_key as goal_project_key,
  g.status as goal_status,
  g.user_id,
  t.title,
  t.description,
  t.acceptance_note,
  t.resolution_note,
  t.external_ref,
  t.source,
  t.tag,
  t.estimated_minutes,
  t.actual_minutes,
  t.status,
  t.due_date,
  t.completed_at,
  t.sort_order,
  t.created_at,
  t.updated_at
from public.goal_tasks t
join public.goal_modules m on m.id = t.module_id
join public.milestones ms on ms.id = m.milestone_id
join public.goals g on g.id = ms.goal_id;
```

### Composite Indexes for Keyset Pagination
Add an incremental migration (`supabase/migrations/<timestamp>_goal_tasks_cursor_index.sql`):
```sql
create index if not exists idx_goal_tasks_created_id_desc
  on public.goal_tasks (created_at desc, id desc);

create index if not exists idx_goal_tasks_updated_id_desc
  on public.goal_tasks (updated_at desc, id desc);

create index if not exists idx_goal_tasks_due_date_id_asc
  on public.goal_tasks (due_date asc nulls last, id asc);
```
*(Optional later: `pg_trgm` GIN index on `title` / `description` if task counts per goal grow large.)*

---

## 3. API Specification: `GET /api/v1/tasks` & `GET /api/v1/goals/[goalId]/tasks`

- `GET /api/v1/tasks` (`src/routes/api/v1/tasks/+server.ts`): Global tasks list endpoint with optional `goal_id` filter (note: goal-scoped `tc_goal_...` tokens still enforce `verifyGoalScope(auth, goalId)` when scoped to a single goal).
- `GET /api/v1/goals/[goalId]/tasks` (extends `src/routes/api/v1/goals/[goalId]/tasks/+server.ts`, which currently only implements `POST`): Convenience alias pre-scoped to `goalId`.

### Auth & Scope
- `authenticateGoalToken(request, 'read')` + `verifyGoalScope(auth, effectiveGoalId)`.
- **Note on Single-Goal Tokens:** Because `tc_goal_...` tokens are bound to a single `auth.goalId`, `GET /api/v1/tasks` enforces `goal_id = auth.goalId` when authenticated via a goal token (while the SPA uses the user's Supabase session to query across all goals).

### Query Parameters (All Optional, Combined with `AND`)

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| `cursor` | `string` (base64 JSON) | `null` | Keyset cursor matching active `sort` + `id` tie-breaker |
| `limit` | `integer` (`1..50`) | `20` | Page size (`limit + 1` fetch to compute `has_more`) |
| `sort` | `'newest' \| 'due_date' \| 'updated'` | `'newest'` | `created_at desc, id desc` \| `due_date asc nulls last, id asc` \| `updated_at desc, id desc` |
| `q` | `string` | `null` | Case-insensitive search across `title`, `description`, `external_ref` (`ILIKE %q%`, sanitized for PostgREST `.or()`) |
| `goal_id` | `csv` of `integer` | `null` | Filter by one or more goal IDs (in `/api/v1/tasks`; scoped to token's `goalId` for single-goal tokens) |
| `milestone_id` | `csv` of `integer` | `null` | Filter by one or more milestone IDs |
| `module_id` | `csv` of `integer` | `null` | Filter by one or more module IDs |
| `status` | `csv` of `GoalTaskStatus` | excludes `cut` (`todo,in_progress,done`) | Filter by `todo,in_progress,done,cut` (UI defaults to `todo,in_progress` open tasks) |
| `tag` | `csv` of `GoalTaskTag` | `null` | Filter by `feature,bug,test,refactor,perf,docs,chore,design,research` |
| `source` | `'web' \| 'api'` | `null` | Filter by task creation source |
| `due_before` | `YYYY-MM-DD` | `null` | `due_date <= due_before` |
| `due_after` | `YYYY-MM-DD` | `null` | `due_date >= due_after` |

### Keyset Cursor & Search Sanitization
- **Cursor Payload** encodes `{ sort, value, id }` (and `null` handling for `due_date asc nulls last, id asc` so tasks without `due_date` paginate deterministically after dated tasks).
- **Search Sanitization:** Strip/escape `,`, `(`, `)`, `*` from `q` before building the PostgREST `.or('title.ilike.%...%,description.ilike.%...%,external_ref.ilike.%...%')` filter. Chaining `.or()` for search and `.or()` for cursor in `supabase-js` `AND`s both groups cleanly.

### Response Shape (`200 OK`)
```json
{
  "items": [
    {
      "id": 42,
      "module_id": 7,
      "title": "Add cursor pagination to tasks endpoint",
      "description": "...",
      "acceptance_note": "...",
      "resolution_note": null,
      "external_ref": null,
      "source": "api",
      "tag": "feature",
      "estimated_minutes": 60,
      "actual_minutes": null,
      "status": "in_progress",
      "due_date": "2026-12-15",
      "completed_at": null,
      "sort_order": 2,
      "created_at": "2026-12-11T12:00:00Z",
      "updated_at": "2026-12-11T12:00:00Z",
      "module": {
        "id": 7,
        "title": "Public API",
        "status": "in_progress"
      },
      "milestone": {
        "id": 3,
        "title": "M2: External Integrations",
        "status": "in_progress"
      },
      "goal": {
        "id": 1,
        "title": "The Commons v2",
        "project_key": "the-commons",
        "status": "active"
      }
    }
  ],
  "next_cursor": "eyJjcmVhdGVkX2F0IjoiMjAyNi0xMi0xMVQxMjowMDowMFoiLCJpZCI6NDJ9",
  "has_more": true
}
```

### Error Codes
- `400`: `invalid_id`, `invalid_cursor`, `invalid_limit`, `invalid_status`, `invalid_tag`, `invalid_source`, `invalid_goal_id`, `invalid_milestone_id`, `invalid_module_id`, `invalid_date`
- `401` / `403`: Token auth or goal scope failure

---

## 4. Frontend Architecture (SPA)

### 4.1 Types (`src/lib/types/goals.ts`)
- Add `GoalTaskWithContext extends GoalTask`:
  ```ts
  export interface GoalTaskWithContext extends GoalTask {
    goal: { id: number; title: string; project_key: string | null; status: GoalStatus };
    milestone: { id: number; title: string; status: MilestoneStatus };
    module: { id: number; title: string; status: GoalModuleStatus };
  }

  export interface GoalTasksFilter {
    q?: string;
    goalIds?: number[];
    milestoneIds?: number[];
    moduleIds?: number[];
    statuses?: GoalTaskStatus[];
    tags?: GoalTaskTag[];
    source?: GoalTaskSource | null;
    dueBefore?: string | null;
    dueAfter?: string | null;
  }
  ```

### 4.2 Service Layer (`src/lib/services/goals-service.ts`)
- Add `fetchGoalTasksPage(filters, sort, cursor, limit = 20, client?)` querying `goal_tasks_with_context` with explicit column selection (no `select('*')`), applying the exact same optional `goalIds`, `milestoneIds`, `moduleIds`, `statuses`, `tags`, `source`, `q`, date range, sort (`newest` | `due_date` | `updated`), and keyset cursor rules.
- Add `fetchGoalFilterOptions(client?)`: lightweight query fetching `(id, title)` for `goals`, `(id, goal_id, title, sort_order)` for `milestones`, and `(id, milestone_id, title, sort_order)` for `goal_modules` to populate the cascading `Goal → Milestone → Module` filter dropdowns and `+ New Task` modal.
- Add `updateGoalTaskDirect(taskId, patch, client?)` and `createGoalTaskDirect(input, client?)` using `.select().single()` for immediate in-place store updates.

### 4.3 Store Layer (`src/lib/state/goals.svelte.ts`)
- Add `allGoalTasks` state:
  - `items: GoalTaskWithContext[]`, `nextCursor`, `hasMore`, `loading`, `loadingMore`, `filters: GoalTasksFilter`.
- **Zero-Refetch Mutations**: Creating, updating, or deleting a task updates `allGoalTasks.items` in-place (`prepend`, `map`, `filter`) without re-fetching the list.
- When `filters` change (with ~250ms debounce on `q`), reset `nextCursor` and fetch page 1 (`limit = 20`).

### 4.4 UI Entry & Reusable Task List Layout

#### Entry Point on `/goals` (`src/routes/(app)/goals/+page.svelte`)
- In `.goals-header` (next to `+ Create Goal`), add a **Task List** link/button navigating to `/goals/tasks` (and on `/goal/[id]/+page.svelte`, link to `/goals/tasks?goal_id=[id]`).

#### Dedicated Page (`src/routes/(app)/goals/tasks/+page.svelte`) — Reusing `/tasks` UI
Reuse the existing task list layout, CSS primitives, and table components from `src/routes/(app)/tasks/` and `src/lib/components/tasks/table/`:
- **Container & Tier 1 Header** (`.tasks-container`, `.tasks-header`, `.tasks-header-left`, `.tasks-header-actions`, globally available from `src/lib/styles/tasks.css`):
  - Left: Back/breadcrumb to `/goals` + `Task List` title (`.tasks-title`) + loaded count pill (`.tasks-badge`).
  - Right: `+ New Task` primary button (`.tasks-btn.tasks-btn-primary`) opening an inline task creation modal (cascading `Goal → Milestone → Module` selector, title, tag, estimate, due date, description).
- **Tier 2 Filter Toolbar** (`.tasks-toolbar`, matching `Toolbar.svelte` / `StatusFilter.svelte` / `SortSelect.svelte`):
  - Single-row inline bar with:
    - Search input (`q`)
    - Sort selector (`Newest`, `Due date`, `Updated`)
    - **Goal** filter dropdown (selecting a Goal scopes the Milestone dropdown)
    - **Milestone** filter dropdown (selecting a Milestone scopes the Module dropdown)
    - **Module** filter dropdown
    - **Status** multi-select filter (defaults to open tasks: `todo`, `in_progress`; supports `done`, `cut`)
    - **Tag** & **Source** (`web` / `api`) filters + `Clear` button
- **Task Table & Rows** (reusing `.tasks-table-row` from `TaskRow.svelte` and `LoadMoreButton.svelte`):
  - **Left side** (`min-width: 0; flex: 1`): Quick status toggle/pill + Task `title` (opens `TaskDetailDrawer.svelte` on click) + `API` badge (if `source === 'api'`).
  - **Right side** (`flex-shrink: 0`):
    - **Goal badge** (`.tasks-badge`, links to `/goal/[goal_id]`, shown when not filtered to a single goal)
    - **Milestone badge** (`.tasks-badge`, links to `/goal/[goal_id]/milestone/[milestone_id]`)
    - **Module badge** (`.tasks-badge`)
    - Tag chip, estimated minutes / `due_date`
  - **Drawer Editing (`TaskDetailDrawer.svelte`)**: Add an optional `onSave?: (task: GoalTask) => Promise<void> | void` prop to `TaskDetailDrawer.svelte` (renders a **Save** button when provided, leaving existing milestone page behavior unchanged) so `/goals/tasks` persists edits directly via `updateGoalTaskDirect()` and updates `allGoalTasks.items` in-place.
  - **Pagination & Empty State**: Reuse `LoadMoreButton.svelte` (`hasMore` / `nextCursor`). Generalize `EmptyState.svelte` with optional `onCreate` / `createHref` (or render `.tasks-empty` directly) since `EmptyState.svelte` currently requires `listId`.

---

## 5. Implementation Checklist (When Ready)
1. **DB Migration**: Create `goal_tasks_with_context` view + composite cursor index; run `pnpm types:db`.
2. **Public API**: Implement `GET` in `src/routes/api/v1/tasks/+server.ts` and `src/routes/api/v1/goals/[goalId]/tasks/+server.ts` + Vitest tests for cursor pagination, multi-filter combinations (including `goal_id`), search, and scope isolation.
3. **SPA Service & Store**: Add `GoalTaskWithContext`, `fetchGoalTasksPage`, and `goalsStore` task-list state + in-place CUD sync.
4. **UI View**:
   - Add **Task List** button to `src/routes/(app)/goals/+page.svelte` header → `/goals/tasks`.
   - Build `src/routes/(app)/goals/tasks/+page.svelte` reusing the `/tasks` list UI (`.tasks-container`, `.tasks-header`, `.tasks-toolbar`, `.tasks-table-row`, `LoadMoreButton.svelte`, `EmptyState.svelte`) with Goal → Milestone → Module cascading filters, Goal/Milestone/Module badges, and `TaskDetailDrawer.svelte`.
