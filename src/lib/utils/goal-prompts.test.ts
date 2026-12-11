import { describe, expect, it } from 'vitest';
import {
	buildSetupPrompt,
	buildTaskAiPrompt,
	PROJECT_KEY_SLUG_REGEX,
	slugifyProjectKey
} from './goal-prompts';

describe('goal-prompts', () => {
	it('slugifies goal titles into valid project_key slugs', () => {
		expect(slugifyProjectKey('Preorder Z v1')).toBe('preorder-z-v1');
		expect(slugifyProjectKey('  Ship The Commons!!  ')).toBe('ship-the-commons');
		expect(PROJECT_KEY_SLUG_REGEX.test(slugifyProjectKey('Brandwala Wholesale Quasar v2'))).toBe(true);
	});

	it('generates a secret-free setup prompt with API URL, project_key, and goalId', () => {
		const prompt = buildSetupPrompt({
			apiUrl: 'https://commons.example.com/api/v1',
			projectKey: 'my-repo',
			goalId: 42
		});
		expect(prompt).toContain('THE_COMMONS_API_URL=https://commons.example.com/api/v1');
		expect(prompt).toContain('THE_COMMONS_PROJECT_KEY=my-repo');
		expect(prompt).toContain('THE_COMMONS_GOAL_TOKEN=<paste-your-tc_goal_-token>');
		expect(prompt).toContain('/goals/42?task_status=todo,in_progress');
		expect(prompt).not.toMatch(/tc_goal_[A-Za-z0-9_-]{10,}/);
	});

	it('generates a per-task AI prompt with description and acceptance fallbacks', () => {
		const prompt = buildTaskAiPrompt({
			task: {
				id: 99,
				title: 'Fix qty validation',
				description: 'Negative qty allowed',
				acceptance_note: 'Unit test passes'
			},
			goalId: 42,
			projectKey: 'my-repo'
		});
		expect(prompt).toContain('Task #99');
		expect(prompt).toContain('Goal #42, project: my-repo');
		expect(prompt).toContain('Title: Fix qty validation');
		expect(prompt).toContain('Description: Negative qty allowed');
		expect(prompt).toContain('Acceptance: Unit test passes');

		const fallbackPrompt = buildTaskAiPrompt({
			task: {
				id: 100,
				title: 'Empty fields',
				description: null,
				acceptance_note: null
			},
			goalId: 42,
			projectKey: null
		});
		expect(fallbackPrompt).toContain('Description: (none)');
		expect(fallbackPrompt).toContain('Acceptance: (none)');
		expect(fallbackPrompt).toContain('project: (unset)');
	});
});
