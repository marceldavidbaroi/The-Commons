-- Add updated_at columns and before-update triggers to milestones, goal_modules,
-- and definition_of_done_items for incremental file-wise sync.

alter table public.milestones
  add column if not exists updated_at timestamptz not null default now();

alter table public.goal_modules
  add column if not exists updated_at timestamptz not null default now();

alter table public.definition_of_done_items
  add column if not exists updated_at timestamptz not null default now();

create or replace function public.set_goals_sync_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_milestones_updated_at on public.milestones;
create trigger trg_milestones_updated_at
  before update on public.milestones
  for each row
  execute function public.set_goals_sync_updated_at();

drop trigger if exists trg_goal_modules_updated_at on public.goal_modules;
create trigger trg_goal_modules_updated_at
  before update on public.goal_modules
  for each row
  execute function public.set_goals_sync_updated_at();

drop trigger if exists trg_dod_items_updated_at on public.definition_of_done_items;
create trigger trg_dod_items_updated_at
  before update on public.definition_of_done_items
  for each row
  execute function public.set_goals_sync_updated_at();
