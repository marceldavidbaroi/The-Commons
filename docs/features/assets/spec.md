# Feature Spec: Assets

> Living feature specification for personal asset & depreciation tracking in The Commons. Automatically rendered at `/dev/document`.

---

## 1. User Goal & UX

- **Problem Statement**: Users want a simple, single-page ledger to track high-value personal purchases (electronics, appliances, gear), monitor warranty coverage, log repair expenses over time, and measure true cost-per-day against an expected lifespan—all in **BDT (`৳`)**.
- **Navigation**: Top-level nav item `/assets` labeled **Assets** in `src/routes/(app)/+layout.svelte`.

### Single-Page Layout (2-Tier Header + Data Table + Slide-Over Drawer)
- **Tier 1 (Header & Summary)**:
  - Left: `Assets` title + compact summary pills powered by a Postgres RPC (`Active` count, `Total Invested`, `Repairs`, `Recovered`).
  - Right: `+ Add Asset` primary CTA button (opens the drawer synchronously in create mode).
- **Tier 2 (Unified Toolbar)**:
  - Single horizontal row with inline **Search** (`name` / `category`), **Status Tabs** (`All | Active | Retired`), **Category Filter** dropdown, and **Loaded / Total** count.
- **Data Table**:
  - Compact rows showing:
    - **Asset**: `name` + `category` subtitle/pill
    - **Purchased**: `purchase_date` + `Days Owned` (`(retired_date ?? today) - purchase_date`)
    - **Invested**: `purchase_price` in `৳` (plus `repair_cost` sub-label if `> 0`)
    - **Cost / Day**: `(purchase_price + repair_cost - resale_amount) / max(days_owned, 1)` in `৳/day`
    - **Warranty**: `Active (until YYYY-MM-DD)` / `Expired` / `—` (when `warranty_months = 0`)
    - **Lifespan**: `days_owned / target_days` progress bar / ratio
    - **Status**: `active` | `broken` | `sold` | `lost` | `gifted`
  - Clicking any row opens the **Asset Drawer** in edit mode.
  - Bottom `Load More` button (keyset cursor pagination, 20 rows per batch).

### Slide-Over Asset Drawer (Insert & Update)
- **Create & Edit Form**:
  - Core fields: `name`, `category` (text input with preset suggestions: `general`, `electronics`, `appliance`, `gear`, `furniture`), `purchase_date` (via `DatePicker.svelte`), `purchase_price` (`৳`), `warranty_months`, `target_days` (default `1095`), `notes`.
  - Lifecycle fields: `status` (`active`, `broken`, `sold`, `lost`, `gifted`).
    - When `status !== 'active'`: reveals optional `retired_date` (via `DatePicker.svelte`, not required) and, when `status === 'sold'`, `resale_amount` (`৳`).
  - Delete action (in edit mode, with confirmation).
- **Repairs Section** (visible in edit mode inside the drawer):
  - Lists logged repairs for the asset (`repair_date`, `cost` in `৳`, `description`) ordered newest first, with a delete button per entry.
  - Inline `+ Add Repair` row (`repair_date` defaulting to today, `cost`, `description`) that inserts into `asset_repairs` and updates the asset's `repair_cost` immediately in store state.

---

## 2. Data & Schema

### Tables, Enum & Trigger: `public.assets` & `public.asset_repairs`

```sql
CREATE TYPE public.asset_status AS ENUM ('active', 'broken', 'sold', 'lost', 'gifted');

CREATE TABLE public.assets (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Core Purchase Details
  name            text NOT NULL,
  category        text NOT NULL DEFAULT 'general',
  purchase_date   date NOT NULL,
  purchase_price  numeric(10, 2) NOT NULL,
  repair_cost     numeric(10, 2) NOT NULL DEFAULT 0, -- Maintained by trigger on asset_repairs

  -- Warranty & Value Benchmark
  warranty_months int NOT NULL DEFAULT 0,
  target_days     int NOT NULL DEFAULT 1095,

  -- Lifecycle & Outcome
  status          public.asset_status NOT NULL DEFAULT 'active',
  retired_date    date,
  resale_amount   numeric(10, 2) NOT NULL DEFAULT 0,

  -- Optional Metadata
  notes           text,

  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.asset_repairs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id        uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  user_id         uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  repair_date     date NOT NULL DEFAULT CURRENT_DATE,
  cost            numeric(10, 2) NOT NULL,
  description     text,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- Keyset pagination indexes
CREATE INDEX idx_assets_user_purchase
  ON public.assets (user_id, purchase_date DESC, id DESC);

CREATE INDEX idx_asset_repairs_asset
  ON public.asset_repairs (asset_id, repair_date DESC, id DESC);

-- RLS
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asset_repairs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "assets_select_own" ON public.assets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "assets_insert_own" ON public.assets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "assets_update_own" ON public.assets FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "assets_delete_own" ON public.assets FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "asset_repairs_select_own" ON public.asset_repairs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "asset_repairs_insert_own" ON public.asset_repairs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "asset_repairs_update_own" ON public.asset_repairs FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "asset_repairs_delete_own" ON public.asset_repairs FOR DELETE USING (auth.uid() = user_id);

-- Keep assets.repair_cost synced with asset_repairs
CREATE OR REPLACE FUNCTION public.sync_asset_repair_cost()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  target_asset_id uuid;
BEGIN
  target_asset_id := COALESCE(NEW.asset_id, OLD.asset_id);
  UPDATE public.assets
  SET repair_cost = COALESCE((
    SELECT SUM(cost) FROM public.asset_repairs WHERE asset_id = target_asset_id
  ), 0)
  WHERE id = target_asset_id;
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_sync_asset_repair_cost
  AFTER INSERT OR UPDATE OR DELETE ON public.asset_repairs
  FOR EACH ROW EXECUTE FUNCTION public.sync_asset_repair_cost();
```

### Summary Aggregation RPC

```sql
CREATE OR REPLACE FUNCTION public.get_asset_summary()
RETURNS TABLE (
  total_count     bigint,
  active_count    bigint,
  total_purchase  numeric,
  total_repair    numeric,
  total_resale    numeric
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT
    COUNT(*)::bigint AS total_count,
    COUNT(*) FILTER (WHERE status = 'active')::bigint AS active_count,
    COALESCE(SUM(purchase_price), 0) AS total_purchase,
    COALESCE(SUM(repair_cost), 0) AS total_repair,
    COALESCE(SUM(resale_amount), 0) AS total_resale
  FROM public.assets
  WHERE user_id = auth.uid();
$$;
```

### Query & Store Rules
- **Explicit Column Selection**:
  - `assets`: `id, name, category, purchase_date, purchase_price, repair_cost, warranty_months, target_days, status, retired_date, resale_amount, notes, created_at, updated_at`
  - `asset_repairs`: `id, asset_id, repair_date, cost, description, created_at`
- **Keyset Pagination**: `limit(20)` ordered by `purchase_date DESC, id DESC`.
- **Zero-Refetch Mutations**: Inserts/updates return `.select(...).single()` and update `assetsStore` in place; repair inserts/deletes adjust the parent asset's `repair_cost` and `summary` locally without re-fetching the asset list.

---

## 3. Route & Component Matrix

| Layer | File | Responsibility |
| --- | --- | --- |
| **Migration** | `supabase/migrations/<timestamp>_create_assets.sql` | Enum, `assets` & `asset_repairs` tables, RLS, indexes, triggers, `get_asset_summary` RPC |
| **Types** | `src/lib/types/assets.ts` | `Asset`, `AssetRepair`, `AssetStatus`, `AssetSummary`, `AssetCursor`, payloads |
| **Service** | `src/lib/services/assets-service.ts` | Keyset list fetch, summary RPC, asset CUD, repair list/insert/delete |
| **Store** | `src/lib/state/assets.svelte.ts` | Rune state (`assets`, `summary`, `repairsByAsset`, filters), cache-first load, local CUD sync |
| **Route** | `src/routes/(app)/assets/+page.svelte` | 2-tier header, toolbar, table wrapper, drawer mounting |
| **Nav** | `src/routes/(app)/+layout.svelte` | Add `/assets` entry to `navItems` |
| **Components** | `src/lib/components/assets/AssetsTable.svelte` | Dense BDT data table with derived Cost/Day, Warranty, and Lifespan columns |
| **Components** | `src/lib/components/assets/AssetDrawer.svelte` | Synchronous slide-over drawer for create/edit + optional `retired_date` |
| **Components** | `src/lib/components/assets/AssetRepairsSection.svelte` | Repair history list & inline `+ Add Repair` form inside edit drawer |
| **Styles** | `src/lib/styles/assets.css` | Flat, high-density table & drawer styles matching app tokens (no blur effects) |

---

## 4. Acceptance Criteria & Invariants

- **RLS Isolation**: Both `assets` and `asset_repairs` enforce `auth.uid() = user_id` on all operations; users cannot read or mutate another user's assets or repairs.
- **Keyset & Column Discipline**: Asset queries use explicit column lists (never `select('*')`) and keyset pagination (`limit(20)` on `(purchase_date, id)`).
- **Zero-Refetch CUD**: Creating, updating, or deleting an asset or repair updates `assetsStore` in memory immediately without firing a secondary list re-fetch.
- **Trigger & RPC Consistency**: Adding or deleting an `asset_repairs` row updates `assets.repair_cost` in Postgres via `trg_sync_asset_repair_cost`, and `get_asset_summary()` returns accurate totals across all user rows regardless of pagination state.
- **Optional Retirement Date**: Changing `status` away from `active` surfaces `retired_date` (optional) and `resale_amount` (when `sold`) without blocking save if `retired_date` is left blank.
