import { appState } from '$lib/state/app.svelte';
import type {
	HomeWidgetInstance,
	HomeWidgetType,
	TaskReminderWidgetConfig
} from '$lib/types/auth';

export interface WidgetRegistryItem {
	type: HomeWidgetType;
	title: string;
	description: string;
	defaultConfig: TaskReminderWidgetConfig;
}

export const WIDGET_REGISTRY: Record<HomeWidgetType, WidgetRegistryItem> = {
	task_reminders: {
		type: 'task_reminders',
		title: 'Task Reminders',
		description: 'Pinned task board filtered by Week or Month due dates.',
		defaultConfig: {
			pinnedListId: null,
			dueRange: 'week',
			includeOverdue: true
		}
	}
};

function createDefaultWidgets(): HomeWidgetInstance[] {
	return [
		{
			id: 'task-reminders-default',
			type: 'task_reminders',
			config: { ...WIDGET_REGISTRY.task_reminders.defaultConfig }
		}
	];
}

export function toLocalDateStr(date: Date): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

export function getDueDateBounds(mode: 'week' | 'month'): {
	startDate: string;
	endDate: string;
	todayStr: string;
	rangeLabel: string;
} {
	const now = new Date();
	const todayStr = toLocalDateStr(now);

	if (mode === 'week') {
		const start = new Date(now);
		start.setDate(now.getDate() - now.getDay());
		const end = new Date(start);
		end.setDate(start.getDate() + 6);
		const startFmt = start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
		const endFmt = end.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
		return {
			startDate: toLocalDateStr(start),
			endDate: toLocalDateStr(end),
			todayStr,
			rangeLabel: `${startFmt} – ${endFmt}`
		};
	}

	const start = new Date(now.getFullYear(), now.getMonth(), 1);
	const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
	return {
		startDate: toLocalDateStr(start),
		endDate: toLocalDateStr(end),
		todayStr,
		rangeLabel: now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
	};
}

function createHomeWidgetsStore() {
	let widgets = $state<HomeWidgetInstance[]>(createDefaultWidgets());
	let initialized = $state(false);
	let isLoading = $state(false);

	async function persist(nextWidgets: HomeWidgetInstance[]) {
		try {
			await appState.updateDisplaySettings({ home_widgets: nextWidgets });
		} catch (err) {
			console.error('Failed to persist home widgets:', err);
		}
	}

	async function loadWidgets(force = false) {
		if (initialized && !force) return;
		isLoading = true;
		try {
			const profile = await appState.getProfile(force);
			const saved = profile?.display_settings?.home_widgets;
			if (Array.isArray(saved)) {
				widgets = saved;
			} else {
				widgets = createDefaultWidgets();
			}
			initialized = true;
		} finally {
			isLoading = false;
		}
	}

	async function addWidget(type: HomeWidgetType) {
		const meta = WIDGET_REGISTRY[type];
		const id = `${type}-${Date.now()}`;
		const next: HomeWidgetInstance = {
			id,
			type,
			config: { ...meta.defaultConfig }
		};
		widgets = [...widgets, next];
		await persist(widgets);
	}

	async function removeWidget(id: string) {
		widgets = widgets.filter((w) => w.id !== id);
		await persist(widgets);
	}

	async function updateWidgetConfig(
		id: string,
		partial: Partial<TaskReminderWidgetConfig>
	) {
		widgets = widgets.map((w) =>
			w.id === id ? { ...w, config: { ...w.config, ...partial } } : w
		);
		await persist(widgets);
	}

	return {
		get widgets() {
			return widgets;
		},
		get isLoading() {
			return isLoading;
		},
		loadWidgets,
		addWidget,
		removeWidget,
		updateWidgetConfig
	};
}

export const homeWidgetsStore = createHomeWidgetsStore();
