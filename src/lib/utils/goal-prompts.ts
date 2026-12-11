import type { GoalTask } from '$lib/types/goals';

export const PROJECT_KEY_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyProjectKey(title: string): string {
	return title
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export function buildSetupPrompt(params: {
	apiUrl: string;
	projectKey: string | null | undefined;
	goalId: number;
}): string {
	const projectKey = params.projectKey?.trim() || '<project_key>';
	const { apiUrl, goalId } = params;

	return `Set up The Commons Goal & Task Sync for this repository:

1. Environment (never commit secrets):
   - Ensure \`.env\` is in \`.gitignore\`.
   - Verify/add in \`.env\`:
     THE_COMMONS_API_URL=${apiUrl}
     THE_COMMONS_PROJECT_KEY=${projectKey}
     THE_COMMONS_GOAL_TOKEN=<paste-your-tc_goal_-token>

2. Add a project rule or skill (e.g. \`.agents/skills/commons-goals/SKILL.md\` or \`AGENTS.md\`) with these instructions:
   - Auth header: \`Authorization: Bearer $THE_COMMONS_GOAL_TOKEN\` (\`Content-Type: application/json\`)
   - Goal ID: \`${goalId}\` (cannot create new goals via API; can update goal details and create/update milestones, modules, and tasks).
   - Endpoints & Workflow:
     - Inspect open work: \`GET $THE_COMMONS_API_URL/goals/${goalId}?task_status=todo,in_progress\`
     - Update goal details: \`PATCH $THE_COMMONS_API_URL/goals/${goalId}\`
     - Create / update / delete milestone (main feature): \`POST $THE_COMMONS_API_URL/goals/${goalId}/milestones\`, \`PATCH\` / \`DELETE $THE_COMMONS_API_URL/milestones/{milestoneId}\`
     - Create / update / delete module (core section): \`POST $THE_COMMONS_API_URL/goals/${goalId}/modules\`, \`PATCH\` / \`DELETE $THE_COMMONS_API_URL/modules/{moduleId}\`
     - Create / update / mark done / delete Definition of Done: \`POST $THE_COMMONS_API_URL/goals/${goalId}/dod\`, \`PATCH\` / \`DELETE $THE_COMMONS_API_URL/dod/{dodId}\` (mark \`is_done: true\` when related tasks are done)
     - Create task: \`POST $THE_COMMONS_API_URL/goals/${goalId}/tasks\` with \`{ "module_id": <int>, "title": "...", "description": "...", "acceptance_note": "...", "estimated_minutes": 60 }\`
     - Claim task before coding: \`PATCH $THE_COMMONS_API_URL/tasks/{taskId}\` with \`{ "status": "in_progress" }\`
     - Complete task after tests/typecheck pass: \`PATCH $THE_COMMONS_API_URL/tasks/{taskId}\` with \`{ "status": "done", "actual_minutes": <int>, "resolution_note": "<changes + checks passed>", "external_ref": "<commit/branch>" }\`
     - Drop task (soft-cut only): \`DELETE $THE_COMMONS_API_URL/tasks/{taskId}\``;
}

export function buildTaskAiPrompt(params: {
	task: Pick<GoalTask, 'id' | 'title' | 'description' | 'acceptance_note'>;
	goalId: number;
	projectKey?: string | null;
}): string {
	const { task, goalId } = params;
	const projectKey = params.projectKey?.trim() || '(unset)';
	const description = task.description?.trim() || '(none)';
	const acceptance = task.acceptance_note?.trim() || '(none)';

	return `Resolve Task #${task.id} from The Commons (Goal #${goalId}, project: ${projectKey}):
- Title: ${task.title}
- Description: ${description}
- Acceptance: ${acceptance}

Use THE_COMMONS_API_URL and THE_COMMONS_GOAL_TOKEN from .env:
1. Mark it in_progress via PATCH /tasks/${task.id}.
2. Implement the fix/feature and verify with local tests/typecheck.
3. Mark it done via PATCH /tasks/${task.id} with actual_minutes, resolution_note, and external_ref.`;
}
