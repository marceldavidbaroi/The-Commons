create table public.catechism_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_slug text not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  is_bookmarked boolean not null default false,
  personal_note text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_slug)
);

create or replace function public.set_catechism_progress_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_catechism_progress_updated_at
  before update on public.catechism_progress
  for each row execute function public.set_catechism_progress_updated_at();

alter table public.catechism_progress enable row level security;

create policy "catechism_progress_select_own"
  on public.catechism_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "catechism_progress_insert_own"
  on public.catechism_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "catechism_progress_update_own"
  on public.catechism_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "catechism_progress_delete_own"
  on public.catechism_progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create index idx_catechism_progress_user_updated
  on public.catechism_progress (user_id, updated_at desc, id desc);
