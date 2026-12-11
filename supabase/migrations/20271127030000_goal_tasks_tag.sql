-- Add task tag classification to goal_tasks
ALTER TABLE public.goal_tasks
	ADD COLUMN IF NOT EXISTS tag text NOT NULL DEFAULT 'feature'
	CHECK (tag IN ('feature', 'bug', 'test', 'refactor', 'perf', 'docs', 'chore', 'design', 'research'));
