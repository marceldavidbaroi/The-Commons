-- Pantry Inventory Management
-- Table: public.pantry_items
-- Single composite index for RLS + cursor pagination (created_at DESC, id DESC)

CREATE TABLE public.pantry_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,

  description  text NOT NULL,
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

-- Single composite index matching default cursor sort order
CREATE INDEX idx_pantry_items_user_cursor
  ON public.pantry_items (user_id, created_at DESC, id DESC);

-- Row Level Security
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

-- Summary Aggregation RPC (matches UI traffic-light predicates)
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
