-- Medicine Corner Inventory Management
-- Table: public.medicine_items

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

-- Partial index for expiry filtering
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
