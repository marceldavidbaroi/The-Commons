-- Add prescription / regular intake schedule & pending deduction tracking to medicine_items

ALTER TABLE public.medicine_items
  ADD COLUMN IF NOT EXISTS intake_mode text NOT NULL DEFAULT 'as_needed'
    CHECK (intake_mode IN ('as_needed', 'scheduled')),
  ADD COLUMN IF NOT EXISTS morning_dose numeric(10, 2) NOT NULL DEFAULT 0
    CHECK (morning_dose >= 0),
  ADD COLUMN IF NOT EXISTS evening_dose numeric(10, 2) NOT NULL DEFAULT 0
    CHECK (evening_dose >= 0),
  ADD COLUMN IF NOT EXISTS night_dose numeric(10, 2) NOT NULL DEFAULT 0
    CHECK (night_dose >= 0),
  ADD COLUMN IF NOT EXISTS instructions text NULL,
  ADD COLUMN IF NOT EXISTS course_start_date date NULL,
  ADD COLUMN IF NOT EXISTS course_end_date date NULL,
  ADD COLUMN IF NOT EXISTS last_deducted_at timestamptz NULL;

ALTER TABLE public.medicine_items
  DROP CONSTRAINT IF EXISTS medicine_items_course_dates_check;

ALTER TABLE public.medicine_items
  ADD CONSTRAINT medicine_items_course_dates_check
  CHECK (course_end_date IS NULL OR course_start_date IS NULL OR course_end_date >= course_start_date);

CREATE INDEX IF NOT EXISTS idx_medicine_items_user_scheduled
  ON public.medicine_items (user_id, created_at DESC, id DESC)
  WHERE intake_mode = 'scheduled';
