-- Add 'retired' value to public.asset_status enum for retired-but-kept assets
ALTER TYPE public.asset_status ADD VALUE IF NOT EXISTS 'retired';
