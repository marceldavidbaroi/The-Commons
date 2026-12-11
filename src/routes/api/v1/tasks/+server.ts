import type { RequestHandler } from './$types';
import { authenticateGoalToken } from '$lib/server/goal-api-auth';
import { handleListGoalTasksRequest } from '$lib/server/goal-tasks-api';

export const GET: RequestHandler = async ({ request, url }) => {
	const authResult = await authenticateGoalToken(request, 'read');
	if (!authResult.ok) return authResult.response;

	return handleListGoalTasksRequest({
		url,
		auth: authResult.auth,
		supabase: authResult.supabase
	});
};
