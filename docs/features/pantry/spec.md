# Feature Spec: Pantry

> Living feature specification for personal pantry inventory management in The Commons. Automatically rendered at `/dev/document`.

---

## 1. User Goal & UX

- **Problem Statement**: Users need a fast, spreadsheet-like ledger to track pantry items, current stock quantities, units, and optional expiry dates, with an immediate visual color indicator showing whether each item is stocked, running low, or out of stock relative to a personal baseline.
- **Navigation**: Top-level nav item `/pantry` labeled **Pantry** in `src/routes/(app)/+layout.svelte`.

### Stock-Level Color Indicator (Baseline Traffic Light)
Each item row displays a color indicator derived from `quantity` vs `baseline` (evaluated in order):
- **Red (Out of Stock)**: `quantity = 0` (empty)
- **Green (Stocked)**: `quantity > 0` and `quantity >= baseline` (healthy stock)
- **Amber (Low)**: `0 < quantity < baseline` (below baseline, needs restock soon)

### Single-Page Layout (2-Tier Header + Excel-Style Inline-Editable Table)
- **Tier 1 (Header & Primary Action)**:
  - Left: `Pantry` title.
  - Right: `+ Add Item` primary CTA button (opens a lightweight creation modal synchronously, or focuses a quick-add row).
- **Tier 2 (Unified Toolbar)**:
  - Single horizontal row (`ListFilter variant="inline"`) with:
    - Inline **Search** (filters by `description`)
    - **Status Tabs** with server-aggregated counts: `All (N) | Out (N) | Low (N) | Stocked (N)`
    - **Type Filter** dropdown (`All types` or `food`, `spices`, `produce`, `paper`, `cleaning`, `pest`, `personal`, `other`)
    - **`? Types` Guide Button** toggling a compact reference panel showing each type and what it covers
    - **Loaded / Total** count (`ListFilterCount`)
- **Excel-Style Inline-Editable Table**:
  - Compact rows (38px–48px height, no outer page padding, no blur effects) with columns:
    - **Status**: Color dot/bar (`Green` / `Amber` / `Red`) + compact label/tooltip
    - **Description**: Item name & details (e.g., `"Basmati Rice — 5kg bag"` or `"Olive Oil"`)
    - **Type**: `pantry_item_type` enum (`food`, `spices`, `produce`, `paper`, `cleaning`, `pest`, `personal`, `other`)
    - **Quantity**: Numeric value (e.g., `2`, `0.5`)
    - **Unit**: Quantity unit (e.g., `kg`, `g`, `L`, `pcs`, `bottle`, `pack`)
    - **Baseline**: Minimum desired stock level (same unit)
    - **Expiry Date**: Optional date (`YYYY-MM-DD`, displays `—` when unset)
    - **Actions**: Subtle row delete button (with confirmation)
  - **Click-to-Edit Cells**:
    - Clicking any cell (`description`, `quantity`, `unit`, `baseline`, `expiry_date`) turns that cell into an inline input immediately.
    - Pressing `Enter` or blurring commits the update only if the value changed; pressing `Escape` cancels and restores the previous value.
    - Updates persist immediately via `updatePantryItem(id, { [field]: value })` and update the row + summary counts in store state with zero refetch.
  - Bottom `Load More` button (keyset cursor pagination, 20 rows per batch).

### Slide-Over Side Dialog (`+ Add Item` & Item Details)
- Opens synchronously on the right with zero cascading `$effect` delays for both creating a new item and viewing/editing full item details (plus delete).
- Fields:
  - `description` (required, text)
  - `quantity` (required, number, default `1`, `>= 0`)
  - `unit` (required, text with common suggestions: `pcs`, `kg`, `g`, `L`, `ml`, `pack`, `bottle`)
  - `baseline` (required, number, default `0`, `>= 0`)
  - `expiry_date` (optional, date)

---

## 2. Data & Schema

### Table: `public.pantry_items` & Enum `public.pantry_item_type`

```sql
CREATE TYPE public.pantry_item_type AS ENUM (
  'food', 'spices', 'produce', 'paper', 'cleaning', 'pest', 'personal', 'other'
);

CREATE TABLE public.pantry_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,

  description  text NOT NULL,
  type         public.pantry_item_type NOT NULL DEFAULT 'food',
  quantity     numeric(10, 2) NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit         text NOT NULL DEFAULT 'pcs',
  baseline     numeric(10, 2) NOT NULL DEFAULT 0 CHECK (baseline >= 0),
  expiry_date  date NULL,
  status       text GENERATED ALWAYS AS (
    CASE
      WHEN quantity <= 0 THEN 'out'
      WHEN quantity >= baseline THEN 'stocked'
      ELSE 'low'
    END
  ) STORED,

  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- Single composite index for RLS + cursor pagination (no extra secondary indexes to keep writes lean)
CREATE INDEX idx_pantry_items_user_cursor
  ON public.pantry_items (user_id, created_at DESC, id DESC);

-- RLS
ALTER TABLE public.pantry_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pantry_items_select_own"
  ON public.pantry_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "pantry_items_insert_own"
  ON public.pantry_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "pantry_items_update_own"
  ON public.pantry_items FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "pantry_items_delete_own"
  ON public.pantry_items FOR DELETE
  USING (auth.uid() = user_id);

-- Auto-update updated_at on row modification
CREATE OR REPLACE FUNCTION public.set_pantry_items_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_pantry_items_updated_at
  BEFORE UPDATE ON public.pantry_items
  FOR EACH ROW EXECUTE FUNCTION public.set_pantry_items_updated_at();
```

### Summary Aggregation RPC

```sql
CREATE OR REPLACE FUNCTION public.get_pantry_summary()
RETURNS TABLE (
  total_count    bigint,
  stocked_count  bigint,
  low_count      bigint,
  out_count      bigint
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT
    COUNT(*)::bigint AS total_count,
    COUNT(*) FILTER (WHERE quantity > 0 AND quantity >= baseline)::bigint AS stocked_count,
    COUNT(*) FILTER (WHERE quantity > 0 AND quantity < baseline)::bigint AS low_count,
    COUNT(*) FILTER (WHERE quantity = 0)::bigint AS out_count
  FROM public.pantry_items
  WHERE user_id = auth.uid();
$$;
```

### Query & Store Rules
- **Explicit Column Selection**: `id, description, quantity, unit, baseline, expiry_date, created_at, updated_at` (never `select('*')`).
- **Keyset Pagination**: `limit(20)` ordered by `created_at DESC, id DESC` (using `(created_at, id)` cursor).
- **Zero-Refetch Mutations**:
  - **Create**: Insert with `.select(...).single()`, prepend to `pantryStore.items`, and adjust `summary` counts locally.
  - **Inline Edit / Update**: Update changed field(s) with `.select(...).single()`, replace item in-place via `.map()`, and adjust `summary` status bucket counts locally if status changed.
  - **Delete**: Delete by `id`, filter out via `.filter()`, and decrement `summary` counts locally.

---

## 3. Route & Component Matrix

| Layer | File | Responsibility |
| --- | --- | --- |
| **Migration** | `supabase/migrations/<timestamp>_create_pantry_items.sql` | `pantry_items` table, keyset index, RLS policies, `updated_at` trigger, `get_pantry_summary` RPC |
| **Types** | `src/lib/types/pantry.ts` | `PantryItem`, `PantryStatus` (`'stocked' \| 'low' \| 'out'`), `PantrySummary`, `PantryCursor`, create/update payloads |
| **Service** | `src/lib/services/pantry-service.ts` | Keyset list fetch (`limit(20)`), `get_pantry_summary` RPC, item create/update/delete |
| **Store** | `src/lib/state/pantry.svelte.ts` | Rune state (`items`, `summary`, `search`, `statusFilter`, `editingCell`), cache-first load, local CUD sync |
| **Route** | `src/routes/(app)/pantry/+page.svelte` | 2-tier header, unified toolbar, table wrapper, add-item modal |
| **Nav** | `src/routes/(app)/+layout.svelte` | Add `/pantry` entry to `navItems` |
| **Components** | `src/lib/components/pantry/PantryTable.svelte` | Dense Excel-like table with click-to-edit cells and baseline traffic-light indicator |
| **Components** | `src/lib/components/pantry/PantryDrawer.svelte` | Synchronous slide-over side dialog for creating items and viewing/editing full details |
| **Styles** | `src/lib/styles/pantry.css` | Flat, high-density table & inline-cell input styles matching app tokens (no blur effects) |

---

## 4. Acceptance Criteria & Invariants

- **RLS Isolation**: `public.pantry_items` enforces `auth.uid() = user_id` on `SELECT`, `INSERT`, `UPDATE`, and `DELETE`; users can only access and mutate their own pantry items.
- **Traffic-Light Accuracy**: Every row's indicator is deterministically derived from `quantity` and `baseline` (`quantity === 0` → Red, `quantity > 0 && quantity >= baseline` → Green, `0 < quantity < baseline` → Amber), and `get_pantry_summary()` uses the exact same mutually exclusive predicates in SQL.
- **Excel-Style Inline Editing**: Clicking any editable cell (`description`, `quantity`, `unit`, `baseline`, `expiry_date`) enters edit mode immediately; `Enter`/blur saves only on change, `Escape` reverts, and negative `quantity` or `baseline` values are rejected.
- **Keyset & Column Discipline**: Queries use explicit column lists (no `select('*')`) and keyset pagination (`limit(20)` on `(created_at DESC, id DESC)`).
- **Zero-Refetch CUD**: Creating, inline-editing, or deleting an item updates `pantryStore` and `summary` in memory immediately without firing a secondary list re-fetch.
