-- Add pantry_item_type enum and type column to public.pantry_items

CREATE TYPE public.pantry_item_type AS ENUM (
  'food',
  'produce',
  'paper',
  'cleaning',
  'pest',
  'personal',
  'other'
);

ALTER TABLE public.pantry_items
  ADD COLUMN type public.pantry_item_type NOT NULL DEFAULT 'food';
