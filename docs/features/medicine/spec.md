# Feature Spec: Medicine Corner

> Living feature specification for personal medicine and first-aid inventory management in The Commons. Automatically rendered at `/dev/document`.

---

## 1. User Goal & UX

- **Problem Statement**: Users need a fast, clean ledger to track household medicines and first-aid supplies—name, type, purpose, separate quantity and unit, and optional expiry date—with immediate visual warnings for expired or soon-to-expire items.
- **Navigation**: Top-level nav item `/medicine` labeled **Medicine** in `src/routes/(app)/+layout.svelte`.

### Expiry & Stock Color Indicator
Each item row displays a status indicator evaluated in priority order:
- **Red (Expired)**: `expiry_date IS NOT NULL` and `expiry_date < CURRENT_DATE`
- **Amber (Expiring Soon)**: `expiry_date IS NOT NULL` and `CURRENT_DATE <= expiry_date <= CURRENT_DATE + 30 days`
- **Muted / Slate (Out of Stock)**: `quantity = 0` (when not expired/expiring)
- **Green (OK)**: `quantity > 0` and (`expiry_date IS NULL` or `expiry_date > CURRENT_DATE + 30 days`)

### Single-Page Layout (2-Tier Header + Inline-Editable Table)
- **Tier 1 (Header & Primary Action)**:
  - Left: `Medicine Corner` title.
  - Right: `+ Add Medicine` primary CTA button (opens a slide-over drawer synchronously).
- **Tier 2 (Unified Toolbar)**:
  - Single horizontal row (`ListFilter variant="inline"`) with:
    - Inline **Search** (filters by `name` or `purpose`)
    - **Status Tabs** with server-aggregated counts: `All (N) | Expiring Soon (N) | Expired (N) | Out (N)`
    - **Type Filter** dropdown (`All types`, `Pill`, `Liquid`, `Cream`, `Bandage`, `Drops`, `Spray`, `Other`)
    - **`? Types` Guide Button** toggling a compact reference panel for each medicine/supply type
    - **Loaded / Total** count (`ListFilterCount`)
- **Inline-Editable Table**:
  - Compact rows (38px–48px height, no outer page padding, no blur effects) with columns:
    - **Status**: Color dot + compact label (`OK` / `Soon` / `Expired` / `Out`)
    - **Name**: Medicine or supply name (e.g., `"Ibuprofen 400mg"`, `"Adhesive Bandages"`)
    - **Type**: `medicine_item_type` enum (`pill`, `liquid`, `cream`, `bandage`, `drops`, `spray`, `other`)
    - **Purpose**: Nullable short text (e.g., `"Fever & pain"`, `"Minor cuts"`, displays `—` when unset)
    - **Quantity**: Numeric value (with quick `-` / `+` stepper or click-to-edit)
    - **Unit**: Separate unit text (e.g., `tabs`, `ml`, `tubes`, `pcs`, `bottles`, `boxes`)
    - **Expiry Date**: Nullable `date` (`YYYY-MM-DD`, displays `No expiry` / `—` when unset; amber/red badge when expiring soon or expired)
    - **Actions**: Row edit / delete button (with confirmation)
  - **Click-to-Edit Cells**:
    - Clicking `name`, `purpose`, `type`, `quantity`, `unit`, or `expiry_date` turns the cell into an inline input.
    - `Enter` or blur commits only if changed; `Escape` cancels.
    - Persists via `updateMedicineItem(id, { [field]: value })` and updates store state + summary counts in-place with zero refetch.
  - Bottom `Load More` button (keyset cursor pagination, 20 rows per batch).

### Slide-Over Side Drawer (`+ Add Medicine` & Details)
- Opens synchronously with zero cascading `$effect` delays.
- Fields:
  - `name` (required, text)
  - `type` (required, select: `pill`, `liquid`, `cream`, `bandage`, `drops`, `spray`, `other`; default `pill`)
  - `purpose` (optional, nullable text)
  - `quantity` (required, number, default `1`, `>= 0`)
  - `unit` (required, text with type-aware default & quick presets: `tabs`, `caps`, `ml`, `tubes`, `pcs`, `drops`, `bottles`, `packs`)
  - `expiry_date` (optional, nullable date)

---

## 2. Data & Schema

### Table: `public.medicine_items` & Enum `public.medicine_item_type`

```sql
CREATE TYPE public.medicine_item_type AS ENUM (
  'pill', 'liquid', 'cream', 'bandage', 'drops', 'spray', 'other'
);

CREATE TABLE public.medicine_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,

  name         text NOT NULL,
  type         public.medicine_item_type NOT NULL DEFAULT 'pill',
  purpose      text NULL,
  quantity     numeric(10, 2) NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit         text NOT NULL DEFAULT 'tabs',
  expiry_date  date NULL,

  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- Composite index for RLS + cursor pagination (created_at DESC, id DESC)
CREATE INDEX idx_medicine_items_user_cursor
  ON public.medicine_items (user_id, created_at DESC, id DESC);

-- Partial index for expiry filtering (only rows with an expiry date)
CREATE INDEX idx_medicine_items_user_expiry
  ON public.medicine_items (user_id, expiry_date)
  WHERE expiry_date IS NOT NULL;

-- Row Level Security
ALTER TABLE public.medicine_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "medicine_items_select_own"
  ON public.medicine_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "medicine_items_insert_own"
  ON public.medicine_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "medicine_items_update_own"
  ON public.medicine_items FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "medicine_items_delete_own"
  ON public.medicine_items FOR DELETE
  USING (auth.uid() = user_id);

-- Auto-update updated_at on row modification
CREATE OR REPLACE FUNCTION public.set_medicine_items_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_medicine_items_updated_at
  BEFORE UPDATE ON public.medicine_items
  FOR EACH ROW EXECUTE FUNCTION public.set_medicine_items_updated_at();

-- Summary Aggregation RPC (counts across all user items)
CREATE OR REPLACE FUNCTION public.get_medicine_summary()
RETURNS TABLE (
  total_count          bigint,
  expiring_soon_count  bigint,
  expired_count        bigint,
  out_count            bigint
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT
    COUNT(*)::bigint AS total_count,
    COUNT(*) FILTER (
      WHERE expiry_date IS NOT NULL
        AND expiry_date >= CURRENT_DATE
        AND expiry_date <= CURRENT_DATE + 30
    )::bigint AS expiring_soon_count,
    COUNT(*) FILTER (
      WHERE expiry_date IS NOT NULL
        AND expiry_date < CURRENT_DATE
    )::bigint AS expired_count,
    COUNT(*) FILTER (WHERE quantity = 0)::bigint AS out_count
  FROM public.medicine_items
  WHERE user_id = auth.uid();
$$;
```

---

## 3. Route & Action Matrix

| Layer | File | Responsibility |
| --- | --- | --- |
| Migration | `supabase/migrations/<timestamp>_create_medicine_items.sql` | Table, enum, indexes, RLS policies, `updated_at` trigger, `get_medicine_summary()` RPC |
| Types | `src/lib/types/medicine.ts` | `MedicineItem`, `MedicineItemType`, `MedicineStatus`, `MedicineSummary`, payloads, type metadata & unit presets |
| Service | `src/lib/services/medicine-service.ts` | `fetchMedicineItemsPage` (keyset `limit(20)`), `fetchMedicineSummary`, `createMedicineItem`, `updateMedicineItem`, `deleteMedicineItem` |
| Store | `src/lib/state/medicine.svelte.ts` | `medicineStore` (Svelte 5 runes, cache-first, zero-refetch CUD, local summary delta updates) |
| Route | `src/routes/(app)/medicine/+page.svelte` | 2-tier header + toolbar, table, and slide-over drawer |
| Components | `src/lib/components/medicine/MedicineTable.svelte`, `MedicineDrawer.svelte` | Inline-editable table & create/edit drawer |
| Navigation | `src/routes/(app)/+layout.svelte` | Sidebar nav link `/medicine` (`Medicine`) |

---

## 4. Acceptance Criteria & Invariants

- **Strict RLS Isolation**: `medicine_items` enforces `auth.uid() = user_id` on `SELECT`, `INSERT`, `UPDATE`, and `DELETE`; `get_medicine_summary()` runs with `SECURITY INVOKER` scoped to `auth.uid()`.
- **Nullable Fields**: `expiry_date` and `purpose` are nullable; items without an expiry date never appear in `Expiring Soon` or `Expired` tabs.
- **Keyset Pagination & Explicit Columns**: All list queries use `created_at DESC, id DESC` cursor pagination with `limit(20)` and explicit column lists (never `select('*')` or `OFFSET`).
- **Zero-Refetch Mutations**: Create, update, and delete use `.select(...).single()` and update `medicineStore.items` and `medicineStore.summary` in-place without re-fetching the list.
- **Separate Quantity & Unit**: `quantity` is stored as a non-negative number (`>= 0`) and `unit` as a separate text field, both independently editable.
