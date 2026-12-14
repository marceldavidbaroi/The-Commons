-- Add priority classification to goal_tasks and expose it in goal_tasks_with_context
ALTER TABLE public.goal_tasks
	ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'medium'
	CHECK (priority IN ('urgent', 'high', 'medium', 'low', 'none'));

CREATE OR REPLACE VIEW public.goal_tasks_with_context
WITH (security_invoker = true) AS
SELECT
	t.id,
	t.module_id,
	m.title AS module_title,
	m.status AS module_status,
	m.milestone_id,
	ms.title AS milestone_title,
	ms.status AS milestone_status,
	ms.goal_id,
	g.title AS goal_title,
	g.project_key AS goal_project_key,
	g.status AS goal_status,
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
	t.updated_at,
	t.priority
FROM public.goal_tasks t
JOIN public.goal_modules m ON m.id = t.module_id
JOIN public.milestones ms ON ms.id = m.milestone_id
JOIN public.goals g ON g.id = ms.goal_id;

GRANT SELECT ON public.goal_tasks_with_context TO authenticated;
GRANT SELECT ON public.goal_tasks_with_context TO service_role;
