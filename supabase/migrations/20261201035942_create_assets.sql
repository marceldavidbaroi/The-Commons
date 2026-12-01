-- Assets & depreciation tracking schema

CREATE TYPE public.asset_status AS ENUM ('active', 'broken', 'sold', 'lost', 'gifted');

CREATE TABLE public.assets (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Core Purchase Details
  name            text NOT NULL,
  category        text NOT NULL DEFAULT 'general',
  purchase_date   date NOT NULL,
  purchase_price  numeric(10, 2) NOT NULL CHECK (purchase_price >= 0),
  repair_cost     numeric(10, 2) NOT NULL DEFAULT 0 CHECK (repair_cost >= 0),

  -- Warranty & Value Benchmark
  warranty_months int NOT NULL DEFAULT 0 CHECK (warranty_months >= 0),
  target_days     int NOT NULL DEFAULT 1095 CHECK (target_days > 0),

  -- Lifecycle & Outcome
  status          public.asset_status NOT NULL DEFAULT 'active',
  retired_date    date,
  resale_amount   numeric(10, 2) NOT NULL DEFAULT 0 CHECK (resale_amount >= 0),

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
  cost            numeric(10, 2) NOT NULL CHECK (cost >= 0),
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

CREATE POLICY "assets_select_own"
  ON public.assets FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "assets_insert_own"
  ON public.assets FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "assets_update_own"
  ON public.assets FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "assets_delete_own"
  ON public.assets FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "asset_repairs_select_own"
  ON public.asset_repairs FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "asset_repairs_insert_own"
  ON public.asset_repairs FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "asset_repairs_update_own"
  ON public.asset_repairs FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "asset_repairs_delete_own"
  ON public.asset_repairs FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Explicit Data API grants (required when auto_expose_new_tables is unset)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assets TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.asset_repairs TO authenticated;

-- Keep assets.updated_at current
CREATE OR REPLACE FUNCTION public.touch_assets_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_assets_updated_at
  BEFORE UPDATE ON public.assets
  FOR EACH ROW EXECUTE FUNCTION public.touch_assets_updated_at();

-- Keep assets.repair_cost synced with asset_repairs
CREATE OR REPLACE FUNCTION public.sync_asset_repair_cost()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_asset_id uuid;
BEGIN
  target_asset_id := COALESCE(NEW.asset_id, OLD.asset_id);
  UPDATE public.assets
  SET
    repair_cost = COALESCE((
      SELECT SUM(cost) FROM public.asset_repairs WHERE asset_id = target_asset_id
    ), 0),
    updated_at = now()
  WHERE id = target_asset_id;
  RETURN COALESCE(NEW, OLD);
END;
$$;

REVOKE ALL ON FUNCTION public.sync_asset_repair_cost() FROM PUBLIC;

CREATE TRIGGER trg_sync_asset_repair_cost
  AFTER INSERT OR UPDATE OR DELETE ON public.asset_repairs
  FOR EACH ROW EXECUTE FUNCTION public.sync_asset_repair_cost();

-- Summary aggregation RPC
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
SET search_path = public
AS $$
  SELECT
    COUNT(*)::bigint AS total_count,
    COUNT(*) FILTER (WHERE status = 'active')::bigint AS active_count,
    COALESCE(SUM(purchase_price), 0) AS total_purchase,
    COALESCE(SUM(repair_cost), 0) AS total_repair,
    COALESCE(SUM(resale_amount), 0) AS total_resale
  FROM public.assets
  WHERE user_id = (SELECT auth.uid());
$$;

GRANT EXECUTE ON FUNCTION public.get_asset_summary() TO authenticated;
