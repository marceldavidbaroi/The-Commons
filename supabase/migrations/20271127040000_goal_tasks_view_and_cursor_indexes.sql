-- View joining goal_tasks with module, milestone, and goal context for cross-goal filtering & keyset pagination
create or replace view public.goal_tasks_with_context
with (security_invoker = true) as
select
  t.id,
  t.module_id,
  m.title as module_title,
  m.status as module_status,
  m.milestone_id,
  ms.title as milestone_title,
  ms.status as milestone_status,
  ms.goal_id,
  g.title as goal_title,
  g.project_key as goal_project_key,
  g.status as goal_status,
  g.user_id,
  t.title,
  t.description,
  t.acceptance_note,
  t.resolution_note,
  t.external_ref,
  t.source,
  t.tag,
  t.estimated_minutes,
  t.actual_minutes,
  t.status,
  t.due_date,
  t.completed_at,
  t.sort_order,
  t.created_at,
  t.updated_at
from public.goal_tasks t
join public.goal_modules m on m.id = t.module_id
join public.milestones ms on ms.id = m.milestone_id
join public.goals g on g.id = ms.goal_id;

grant select on public.goal_tasks_with_context to authenticated;
grant select on public.goal_tasks_with_context to service_role;

-- Composite indexes for keyset cursor pagination across sort modes
create index if not exists idx_goal_tasks_created_id_desc
  on public.goal_tasks (created_at desc, id desc);

create index if not exists idx_goal_tasks_updated_id_desc
  on public.goal_tasks (updated_at desc, id desc);

create index if not exists idx_goal_tasks_due_date_id_asc
  on public.goal_tasks (due_date asc nulls last, id asc);
