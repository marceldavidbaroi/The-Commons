import type { RequestHandler } from './$types';
import {
	apiError,
	apiJson,
	authenticateGoalToken,
	DOD_COLS,
	GOAL_DETAIL_COLS,
	MILESTONE_COLS,
	MODULE_COLS,
	parsePositiveIntId,
	TASK_COLS,
	verifyGoalScope
} from '$lib/server/goal-api-auth';

export const GET: RequestHandler = async ({ params, request, url }) => {
	const authResult = await authenticateGoalToken(request, 'read');
	if (!authResult.ok) return authResult.response;

	const goalId = parsePositiveIntId(params.goalId, 'goalId');
	if (!goalId) {
		return apiError(400, 'invalid_id', 'Invalid goalId');
	}

	const scopeErr = verifyGoalScope(authResult.auth, goalId);
	if (scopeErr) return scopeErr;

	const sinceParam = url.searchParams.get('since');
	let sinceIso: string | null = null;
	if (sinceParam !== null && sinceParam.trim() !== '') {
		const parsed = Date.parse(sinceParam);
		if (Number.isNaN(parsed)) {
			return apiError(400, 'invalid_since', 'since must be a valid ISO-8601 timestamp');
		}
		sinceIso = new Date(parsed).toISOString();
	}

	const serverTime = new Date().toISOString();
	const { auth, supabase } = authResult;

	const { data: goal, error: goalErr } = await supabase
		.from('goals')
		.select(GOAL_DETAIL_COLS)
		.eq('id', goalId)
		.eq('user_id', auth.userId)
		.maybeSingle();

	if (goalErr) return apiError(500, 'internal_error', goalErr.message);
	if (!goal) return apiError(404, 'not_found', 'Goal not found');

	const goalChanged = !sinceIso || Date.parse(goal.updated_at) > Date.parse(sinceIso);

	const [{ data: milestones, error: msErr }, { data: dodItems, error: dodErr }] = await Promise.all([
		supabase
			.from('milestones')
			.select(MILESTONE_COLS)
			.eq('goal_id', goalId)
			.order('sort_order', { ascending: true })
			.order('id', { ascending: true }),
		supabase
			.from('definition_of_done_items')
			.select(DOD_COLS)
			.eq('goal_id', goalId)
			.order('sort_order', { ascending: true })
			.order('id', { ascending: true })
	]);

	if (msErr) return apiError(500, 'internal_error', msErr.message);
	if (dodErr) return apiError(500, 'internal_error', dodErr.message);

	const allMilestones = milestones ?? [];
	const allDod = dodItems ?? [];

	const changedMilestones = sinceIso
		? allMilestones.filter((m) => Date.parse(m.updated_at) > Date.parse(sinceIso))
		: allMilestones;

	const dodChanged =
		!sinceIso || allDod.some((d) => Date.parse(d.updated_at) > Date.parse(sinceIso));

	const milestoneIds = allMilestones.map((m) => m.id);
	let allModules: Array<{
		id: number;
		milestone_id: number;
		title: string;
		description: string | null;
		sort_order: number;
		status: string;
		updated_at: string;
	}> = [];

	if (milestoneIds.length > 0) {
		const { data: mods, error: modErr } = await supabase
			.from('goal_modules')
			.select(MODULE_COLS)
			.in('milestone_id', milestoneIds)
			.order('sort_order', { ascending: true })
			.order('id', { ascending: true });

		if (modErr) return apiError(500, 'internal_error', modErr.message);
		allModules = mods ?? [];
	}

	let dirtyModuleIds: number[];
	if (!sinceIso) {
		dirtyModuleIds = allModules.map((m) => m.id);
	} else {
		const sinceMs = Date.parse(sinceIso);
		const dirtySet = new Set(
			allModules.filter((m) => Date.parse(m.updated_at) > sinceMs).map((m) => m.id)
		);
		const allModuleIds = allModules.map((m) => m.id);
		if (allModuleIds.length > 0) {
			const { data: changedTasks, error: taskCheckErr } = await supabase
				.from('goal_tasks')
				.select('module_id')
				.in('module_id', allModuleIds)
				.gt('updated_at', sinceIso);

			if (taskCheckErr) return apiError(500, 'internal_error', taskCheckErr.message);
			for (const t of changedTasks ?? []) {
				dirtySet.add(t.module_id);
			}
		}
		dirtyModuleIds = Array.from(dirtySet);
	}

	const tasksByModule = new Map<number, Array<Record<string, unknown>>>();
	if (dirtyModuleIds.length > 0) {
		const { data: tasks, error: taskErr } = await supabase
			.from('goal_tasks')
			.select(TASK_COLS)
			.in('module_id', dirtyModuleIds)
			.neq('status', 'cut')
			.order('sort_order', { ascending: true })
			.order('id', { ascending: true });

		if (taskErr) return apiError(500, 'internal_error', taskErr.message);
		for (const task of tasks ?? []) {
			const list = tasksByModule.get(task.module_id) ?? [];
			list.push(task);
			tasksByModule.set(task.module_id, list);
		}
	}

	const dirtyIdSet = new Set(dirtyModuleIds);
	const changedModules = allModules
		.filter((m) => dirtyIdSet.has(m.id))
		.map((m) => ({
			...m,
			tasks: tasksByModule.get(m.id) ?? []
		}));

	return apiJson({
		server_time: serverTime,
		since: sinceIso,
		goal: goalChanged ? goal : null,
		dod_items: dodChanged ? allDod : null,
		milestones: changedMilestones,
		modules: changedModules
	});
};
