-- Add 'spices' value to public.pantry_item_type enum

ALTER TYPE public.pantry_item_type ADD VALUE IF NOT EXISTS 'spices';
