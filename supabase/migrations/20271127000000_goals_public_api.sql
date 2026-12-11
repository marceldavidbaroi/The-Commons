-- Goals Public API: project_key on goals, task resolution fields, DoD completion fields,
-- goal_api_tokens table with RLS & indexes, and token provisioning/revocation RPCs.

-- 1. Enable pgcrypto in extensions schema
create extension if not exists pgcrypto with schema extensions;

-- 2. public.goals: add project_key slug + unique index + update goal_summaries view
alter table public.goals
  add column if not exists project_key text;

alter table public.goals
  drop constraint if exists goals_project_key_format_check;

alter table public.goals
  add constraint goals_project_key_format_check
  check (project_key is null or project_key ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$');

create unique index if not exists idx_goals_user_project_key_unique
  on public.goals (user_id, project_key)
  where project_key is not null;

create or replace view public.goal_summaries
with (security_invoker = true) as
select
  g.id,
  g.user_id,
  g.title,
  g.north_star,
  g.start_date,
  g.target_end_date,
  g.weekly_hours_budget,
  g.status,
  g.created_at,
  g.updated_at,
  count(m.id)::integer as total_milestones,
  count(m.id) filter (where m.status = 'passed')::integer as passed_milestones,
  g.project_key
from public.goals g
left join public.milestones m on m.goal_id = g.id
group by g.id;

-- 3. public.goal_tasks: add description, resolution_note, external_ref, source, timestamps + trigger
alter table public.goal_tasks
  add column if not exists description text,
  add column if not exists resolution_note text,
  add column if not exists external_ref text,
  add column if not exists source text not null default 'web',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.goal_tasks
  drop constraint if exists goal_tasks_source_check;

alter table public.goal_tasks
  add constraint goal_tasks_source_check
  check (source in ('web', 'api'));

create or replace function public.set_goal_tasks_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_goal_tasks_updated_at on public.goal_tasks;

create trigger trg_goal_tasks_updated_at
  before update on public.goal_tasks
  for each row
  execute function public.set_goal_tasks_updated_at();

-- 4. public.definition_of_done_items: add completion tracking for human or agent
alter table public.definition_of_done_items
  add column if not exists is_done boolean not null default false,
  add column if not exists completed_at timestamptz,
  add column if not exists completed_by text;

alter table public.definition_of_done_items
  drop constraint if exists dod_items_completed_by_check;

alter table public.definition_of_done_items
  add constraint dod_items_completed_by_check
  check (completed_by is null or completed_by in ('human', 'agent'));

-- 5. public.goal_api_tokens: scoped API tokens per goal
create table if not exists public.goal_api_tokens (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id bigint not null references public.goals(id) on delete cascade,
  project_key text,
  label text not null default 'Auto-generated project key',
  token_prefix text not null,
  token_hash text not null unique,
  scope text not null default 'read_write' check (scope in ('read', 'read_write')),
  last_used_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_goal_api_tokens_user_created_id
  on public.goal_api_tokens (user_id, created_at desc, id desc);

create index if not exists idx_goal_api_tokens_goal_id
  on public.goal_api_tokens (goal_id);

alter table public.goal_api_tokens enable row level security;

create policy "goal_api_tokens_select_own"
  on public.goal_api_tokens for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "goal_api_tokens_insert_own"
  on public.goal_api_tokens for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "goal_api_tokens_update_own"
  on public.goal_api_tokens for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "goal_api_tokens_delete_own"
  on public.goal_api_tokens for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Postgres RPCs for token provisioning & revocation
create or replace function public.provision_goal_api_token(
  p_goal_id bigint,
  p_label text default 'Auto-generated project key',
  p_scope text default 'read_write'
)
returns table (
  id bigint,
  token text,
  token_prefix text,
  label text,
  scope text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid := auth.uid();
  v_project_key text;
  v_label text;
  v_raw_token text;
  v_token_prefix text;
  v_token_hash text;
  v_id bigint;
  v_created_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if p_scope not in ('read', 'read_write') then
    raise exception 'Invalid scope: %. Must be read or read_write.', p_scope using errcode = '22023';
  end if;

  select g.project_key
  into v_project_key
  from public.goals g
  where g.id = p_goal_id
    and g.user_id = v_user_id;

  if not found then
    raise exception 'Goal not found or access denied' using errcode = '42501';
  end if;

  v_label := coalesce(nullif(btrim(p_label), ''), 'Auto-generated project key');
  v_raw_token := 'tc_goal_' || replace(
    replace(
      replace(
        rtrim(encode(extensions.gen_random_bytes(32), 'base64'), '='),
        E'\n',
        ''
      ),
      '+',
      '-'
    ),
    '/',
    '_'
  );
  v_token_prefix := left(v_raw_token, 12);
  v_token_hash := encode(extensions.digest(convert_to(v_raw_token, 'utf8'), 'sha256'), 'hex');

  insert into public.goal_api_tokens (
    user_id,
    goal_id,
    project_key,
    label,
    token_prefix,
    token_hash,
    scope
  )
  values (
    v_user_id,
    p_goal_id,
    v_project_key,
    v_label,
    v_token_prefix,
    v_token_hash,
    p_scope
  )
  returning goal_api_tokens.id, goal_api_tokens.created_at
  into v_id, v_created_at;

  return query
  select v_id, v_raw_token, v_token_prefix, v_label, p_scope, v_created_at;
end;
$$;

revoke all on function public.provision_goal_api_token(bigint, text, text) from public;
grant execute on function public.provision_goal_api_token(bigint, text, text) to authenticated;

create or replace function public.revoke_goal_api_token(
  p_token_id bigint
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  update public.goal_api_tokens
  set revoked_at = coalesce(revoked_at, now())
  where id = p_token_id
    and user_id = v_user_id;

  if not found then
    raise exception 'Token not found or access denied' using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.revoke_goal_api_token(bigint) from public;
grant execute on function public.revoke_goal_api_token(bigint) to authenticated;
