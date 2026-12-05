import { getSupabaseClient } from '$lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database.types';
import type {
  ListRecord,
  TaskRecord,
  TaskSortMode,
  TaskStatus,
  TaskPriority,
  TaskCursorPayload,
  FetchTasksParams,
  TasksPageResponse,
  ResolvedChip,
  TaskBacklink
} from '$lib/types/tasks';

function getClient(customClient?: SupabaseClient<Database>): SupabaseClient<Database> {
  return customClient || getSupabaseClient();
}

export function serializeCursor(payload: TaskCursorPayload): string {
  return btoa(JSON.stringify(payload));
}

export function deserializeCursor(cursor: string): TaskCursorPayload | null {
  try {
    return JSON.parse(atob(cursor)) as TaskCursorPayload;
  } catch {
    return null;
  }
}

// -------------------------------------------------------------
// LISTS API
// -------------------------------------------------------------

const LIST_COLUMNS =
  'id, name, owner_id, parent_list_id, sort_mode, live_tasks_count, active_tasks_count, deleted_at, trash_reason, created_at, updated_at';

function collectDescendantIds(
  rootId: number,
  rows: Array<{ id: number; parent_list_id: number | null }>
): number[] {
  const byParent = new Map<number, number[]>();
  for (const row of rows) {
    if (row.parent_list_id !== null) {
      const children = byParent.get(row.parent_list_id) ?? [];
      children.push(row.id);
      byParent.set(row.parent_list_id, children);
    }
  }
  const result: number[] = [rootId];
  for (let i = 0; i < result.length; i++) {
    const children = byParent.get(result[i]);
    if (children) result.push(...children);
  }
  return result;
}

export async function fetchLists(customClient?: SupabaseClient<Database>): Promise<ListRecord[]> {
  const supabase = getClient(customClient);
  const { data, error } = await supabase
    .from('lists')
    .select(LIST_COLUMNS)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching lists:', error);
    throw error;
  }
  return (data || []) as ListRecord[];
}

export async function fetchListById(id: number | string, customClient?: SupabaseClient<Database>): Promise<ListRecord | null> {
  const numericId = Number(id);
  if (isNaN(numericId)) return null;

  const supabase = getClient(customClient);
  const { data, error } = await supabase
    .from('lists')
    .select(LIST_COLUMNS)
    .eq('id', numericId)
    .single();

  if (error) {
    if (error.code === 'PGRST116' || error.code === '22P02') return null;
    console.error('Error fetching list by id:', error);
    throw error;
  }
  return data as ListRecord;
}

export async function createList(
  name: string,
  parentListId: number | null = null,
  customClient?: SupabaseClient<Database>
): Promise<ListRecord> {
  const supabase = getClient(customClient);
  const { data, error } = await supabase
    .from('lists')
    .insert({ name: name.trim(), parent_list_id: parentListId })
    .select(LIST_COLUMNS)
    .single();

  if (error) {
    console.error('Error creating list:', error);
    throw error;
  }
  return data as ListRecord;
}

export async function renameList(id: number | string, name: string, customClient?: SupabaseClient<Database>): Promise<ListRecord> {
  const supabase = getClient(customClient);
  const numericId = Number(id);
  const { data, error } = await supabase
    .from('lists')
    .update({ name: name.trim(), updated_at: new Date().toISOString() })
    .eq('id', numericId)
    .select(LIST_COLUMNS)
    .single();

  if (error) {
    console.error('Error renaming list:', error);
    throw error;
  }
  return data as ListRecord;
}

export async function updateListSortMode(id: number | string, sort_mode: TaskSortMode, customClient?: SupabaseClient<Database>): Promise<ListRecord> {
  const supabase = getClient(customClient);
  const numericId = Number(id);
  const { data, error } = await supabase
    .from('lists')
    .update({ sort_mode, updated_at: new Date().toISOString() })
    .eq('id', numericId)
    .select(LIST_COLUMNS)
    .single();

  if (error) {
    console.error('Error updating list sort mode:', error);
    throw error;
  }
  return data as ListRecord;
}

/**
 * Soft delete list, any descendant sub-lists, and all their live tasks as a bundle.
 */
export async function trashListBundle(id: number | string, customClient?: SupabaseClient<Database>): Promise<void> {
  const supabase = getClient(customClient);
  const numericId = Number(id);
  const now = new Date().toISOString();

  const { data: liveLists, error: fetchErr } = await supabase
    .from('lists')
    .select('id, parent_list_id')
    .is('deleted_at', null);

  if (fetchErr) throw fetchErr;
  const targetIds = collectDescendantIds(
    numericId,
    (liveLists || []) as Array<{ id: number; parent_list_id: number | null }>
  );

  // 1. Soft delete all live tasks in list + sub-lists with trash_reason = 'list_deleted'
  const { error: tasksErr } = await supabase
    .from('tasks')
    .update({ deleted_at: now, trash_reason: 'list_deleted', updated_at: now })
    .in('list_id', targetIds)
    .is('deleted_at', null);

  if (tasksErr) throw tasksErr;

  // 2. Soft delete list + sub-lists
  const { error: listErr } = await supabase
    .from('lists')
    .update({ deleted_at: now, trash_reason: 'list_deleted', updated_at: now })
    .in('id', targetIds);

  if (listErr) throw listErr;
}

// -------------------------------------------------------------
// TASKS API & KEYSET PAGINATION
// -------------------------------------------------------------

export async function fetchTasksPage(
  params: FetchTasksParams,
  customClient?: SupabaseClient<Database>
): Promise<TasksPageResponse> {
  const supabase = getClient(customClient);
  const {
    listId,
    sortMode,
    statusFilters,
    priorityFilters,
    scope = 'all',
    subListIds,
    dueTab,
    cursor,
    limit = 10
  } = params as typeof params & { dueTab?: DueTab };
  const numericListId = Number(listId);

  // 1. Resolve target list IDs (own list + descendant sub-lists) and totalLive
  let descendantOnlyIds: number[];
  let totalLive = 0;

  if (scope === 'own') {
    descendantOnlyIds = [];
    const list = await fetchListById(numericListId, customClient);
    totalLive = list?.live_tasks_count ?? 0;
  } else {
    const { data: liveLists, error: listsErr } = await supabase
      .from('lists')
      .select('id, parent_list_id, live_tasks_count')
      .is('deleted_at', null);

    if (listsErr) throw listsErr;
    const rows = (liveLists || []) as Array<{
      id: number;
      parent_list_id: number | null;
      live_tasks_count: number;
    }>;

    descendantOnlyIds = subListIds
      ? subListIds
      : collectDescendantIds(numericListId, rows).filter((id) => id !== numericListId);

    const targetSet = new Set(
      scope === 'sublists' ? descendantOnlyIds : [numericListId, ...descendantOnlyIds]
    );
    for (const row of rows) {
      if (targetSet.has(row.id)) {
        totalLive += row.live_tasks_count || 0;
      }
    }
  }

  const targetListIds =
    scope === 'own'
      ? [numericListId]
      : scope === 'sublists'
        ? descendantOnlyIds
        : [numericListId, ...descendantOnlyIds];

  if (targetListIds.length === 0) {
    return { tasks: [], nextCursor: null, totalLive: 0, totalFiltered: 0 };
  }

  // 2. Build base query for tasks
  let query = supabase
    .from('tasks')
    .select('id, list_id, title, description_html, status, priority, due_date, position, deleted_at, trash_reason, created_at, updated_at')
    .in('list_id', targetListIds)
    .is('deleted_at', null);

  if (statusFilters && statusFilters.length > 0) {
    query = query.in('status', statusFilters);
  }

  if (priorityFilters && priorityFilters.length > 0) {
    query = query.in('priority', priorityFilters);
  }

  if (dueTab && dueTab !== 'all') {
    const now = new Date();
    const todayStr = toLocalDateStr(now);
    if (dueTab === 'today') {
      query = query.eq('due_date', todayStr);
    } else if (dueTab === 'yesterday') {
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      query = query.eq('due_date', toLocalDateStr(yesterday));
    } else if (dueTab === 'later') {
      query = query.gt('due_date', todayStr);
    } else if (dueTab === 'due') {
      query = query.lt('due_date', todayStr).neq('status', 'done');
    } else if (dueTab === 'no_due') {
      query = query.is('due_date', null);
    }
  }

  // Handle keyset cursor if present
  if (cursor) {
    const payload = deserializeCursor(cursor);
    if (payload && payload.sort_mode === sortMode) {
      if (sortMode === 'created' && payload.created_at) {
        query = query.or(
          `created_at.gt.${payload.created_at},and(created_at.eq.${payload.created_at},id.gt.${payload.id})`
        );
      } else if (sortMode === 'manual' && payload.position !== undefined) {
        query = query.or(
          `position.gt.${payload.position},and(position.eq.${payload.position},id.gt.${payload.id})`
        );
      } else if (sortMode === 'priority' && payload.priority && payload.created_at) {
        query = query.or(
          `priority.lt.${payload.priority},and(priority.eq.${payload.priority},created_at.gt.${payload.created_at}),and(priority.eq.${payload.priority},created_at.eq.${payload.created_at},id.gt.${payload.id})`
        );
      }
    }
  }

  // Order by matching the composite index
  if (sortMode === 'created') {
    query = query.order('created_at', { ascending: true }).order('id', { ascending: true });
  } else if (sortMode === 'priority') {
    query = query
      .order('priority', { ascending: false })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true });
  } else if (sortMode === 'manual') {
    query = query.order('position', { ascending: true }).order('id', { ascending: true });
  } else if (sortMode === 'due_date') {
    query = query
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('id', { ascending: true });
  }

  query = query.limit(limit + 1);

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching tasks page:', error);
    throw error;
  }

  const items = (data || []) as TaskRecord[];
  let nextCursor: string | null = null;

  if (items.length > limit) {
    const extra = items.pop()!;
    const last = items[items.length - 1];
    if (last) {
      const payload: TaskCursorPayload = {
        sort_mode: sortMode,
        id: last.id,
        created_at: last.created_at,
        priority: last.priority,
        position: last.position
      };
      nextCursor = serializeCursor(payload);
    }
  }

  // 3. Count total matching filtered (if filters applied)
  let totalFiltered = totalLive;
  const hasFilters = (statusFilters && statusFilters.length > 0) || (priorityFilters && priorityFilters.length > 0);
  if (hasFilters) {
    let countQuery = supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .in('list_id', targetListIds)
      .is('deleted_at', null);

    if (statusFilters && statusFilters.length > 0) {
      countQuery = countQuery.in('status', statusFilters);
    }
    if (priorityFilters && priorityFilters.length > 0) {
      countQuery = countQuery.in('priority', priorityFilters);
    }

    const { count, error: countErr } = await countQuery;
    if (!countErr && count !== null) {
      totalFiltered = count;
    }
  }

  return {
    tasks: items,
    nextCursor,
    totalLive,
    totalFiltered
  };
}

export async function fetchTaskById(id: number | string, customClient?: SupabaseClient<Database>): Promise<TaskRecord | null> {
  const numericId = Number(id);
  if (isNaN(numericId)) return null;

  const supabase = getClient(customClient);
  const { data, error } = await supabase
    .from('tasks')
    .select('id, list_id, title, description_html, status, priority, due_date, position, deleted_at, trash_reason, created_at, updated_at')
    .eq('id', numericId)
    .single();

  if (error) {
    if (error.code === 'PGRST116' || error.code === '22P02') return null;
    console.error('Error fetching task by id:', error);
    throw error;
  }
  return data as TaskRecord;
}

export async function createTask(
  payload: {
    list_id: number | string;
    title: string;
    description_html?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    due_date?: string | null;
    position?: number;
  },
  customClient?: SupabaseClient<Database>
): Promise<TaskRecord> {
  const supabase = getClient(customClient);
  const numericListId = Number(payload.list_id);

  let nextPos = payload.position;
  if (nextPos === undefined) {
    // Compute position as max(position) + 1 for manual sorting mode
    const { data: maxPosData } = await supabase
      .from('tasks')
      .select('position')
      .eq('list_id', numericListId)
      .order('position', { ascending: false })
      .limit(1);

    nextPos = maxPosData && maxPosData.length > 0 ? (maxPosData[0].position || 0) + 1 : 1;
  }

  const descHtml = payload.description_html ?? '';
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      list_id: numericListId,
      title: payload.title.trim(),
      description_html: descHtml,
      status: payload.status ?? 'todo',
      priority: payload.priority ?? 'none',
      due_date: payload.due_date ?? null,
      position: nextPos
    })
    .select('id, list_id, title, description_html, status, priority, due_date, position, deleted_at, trash_reason, created_at, updated_at')
    .single();

  if (error) {
    console.error('Error creating task:', error);
    throw error;
  }

  const created = data as TaskRecord;

  // Sync [[ task links only if any exist in description
  if (extractTaskIdsFromHtml(descHtml).length > 0) {
    await syncTaskLinks(created.id, descHtml, customClient);
  }

  return created;
}

export async function updateTask(
  id: number | string,
  payload: {
    title?: string;
    description_html?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    due_date?: string | null;
  },
  customClient?: SupabaseClient<Database>
): Promise<TaskRecord> {
  const supabase = getClient(customClient);
  const numericId = Number(id);
  const updates: Database['public']['Tables']['tasks']['Update'] = { updated_at: new Date().toISOString() };
  if (payload.title !== undefined) updates.title = payload.title.trim();
  if (payload.description_html !== undefined) updates.description_html = payload.description_html;
  if (payload.status !== undefined) updates.status = payload.status;
  if (payload.priority !== undefined) updates.priority = payload.priority;
  if (payload.due_date !== undefined) updates.due_date = payload.due_date;

  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', numericId)
    .select('id, list_id, title, description_html, status, priority, due_date, position, deleted_at, trash_reason, created_at, updated_at')
    .single();

  if (error) {
    console.error('Error updating task:', error);
    throw error;
  }

  const updated = data as TaskRecord;

  if (payload.description_html !== undefined) {
    await syncTaskLinks(updated.id, payload.description_html, customClient);
  }

  return updated;
}

export async function updateTaskStatus(id: number | string, status: TaskStatus, customClient?: SupabaseClient<Database>): Promise<TaskRecord> {
  return updateTask(id, { status }, customClient);
}

export async function updateTaskPriority(id: number | string, priority: TaskPriority, customClient?: SupabaseClient<Database>): Promise<TaskRecord> {
  return updateTask(id, { priority }, customClient);
}

export async function updateTaskDueDate(id: number | string, due_date: string | null, customClient?: SupabaseClient<Database>): Promise<TaskRecord> {
  return updateTask(id, { due_date }, customClient);
}

export async function updateTaskPosition(id: number | string, position: number, customClient?: SupabaseClient<Database>): Promise<void> {
  const supabase = getClient(customClient);
  const numericId = Number(id);
  const { error } = await supabase
    .from('tasks')
    .update({ position, updated_at: new Date().toISOString() })
    .eq('id', numericId);

  if (error) {
    console.error('Error updating task position:', error);
    throw error;
  }
}

/**
 * Soft delete task individually
 */
export async function trashTask(id: number | string, customClient?: SupabaseClient<Database>): Promise<void> {
  const supabase = getClient(customClient);
  const numericId = Number(id);
  const now = new Date().toISOString();
  const { error } = await supabase
    .from('tasks')
    .update({ deleted_at: now, trash_reason: 'individual', updated_at: now })
    .eq('id', numericId);

  if (error) {
    console.error('Error trashing task:', error);
    throw error;
  }
}

/**
 * Soft delete multiple tasks in bulk
 */
export async function bulkTrashTasks(ids: (number | string)[], customClient?: SupabaseClient<Database>): Promise<void> {
  if (ids.length === 0) return;
  const supabase = getClient(customClient);
  const numericIds = ids.map(Number);
  const now = new Date().toISOString();
  const { error } = await supabase
    .from('tasks')
    .update({ deleted_at: now, trash_reason: 'bulk', updated_at: now })
    .in('id', numericIds);

  if (error) {
    console.error('Error bulk trashing tasks:', error);
    throw error;
  }
}

// -------------------------------------------------------------
// TASK LINKS & CHIP RESOLUTION
// -------------------------------------------------------------

export function extractTaskIdsFromHtml(html: string): number[] {
  if (!html) return [];
  const matches = html.matchAll(/data-task-id="([^"]+)"/g);
  const ids = new Set<number>();
  for (const m of matches) {
    if (m[1]) {
      const num = Number(m[1]);
      if (!isNaN(num)) ids.add(num);
    }
  }
  return Array.from(ids);
}

export async function syncTaskLinks(sourceTaskId: number | string, html: string, customClient?: SupabaseClient<Database>): Promise<void> {
  const supabase = getClient(customClient);
  const numSourceId = Number(sourceTaskId);
  const targetIds = extractTaskIdsFromHtml(html);

  // 1. Fetch current links for this source
  const { data: existing, error: fetchErr } = await supabase
    .from('task_links')
    .select('target_task_id')
    .eq('source_task_id', numSourceId);

  if (fetchErr) throw fetchErr;

  const currentTargets = new Set<number>((existing || []).map((row) => row.target_task_id));
  const newTargets = new Set<number>(targetIds.filter(id => id !== numSourceId));

  const toInsert = [...newTargets].filter(id => !currentTargets.has(id));
  const toDelete = [...currentTargets].filter(id => !newTargets.has(id));

  if (toDelete.length > 0) {
    const { error: delErr } = await supabase
      .from('task_links')
      .delete()
      .eq('source_task_id', numSourceId)
      .in('target_task_id', toDelete);
    if (delErr) console.warn('Error deleting stale links:', delErr);
  }

  if (toInsert.length > 0) {
    const rows = toInsert.map(target_task_id => ({
      source_task_id: numSourceId,
      target_task_id
    }));
    const { error: insErr } = await supabase
      .from('task_links')
      .insert(rows);
    if (insErr) console.warn('Error inserting new links:', insErr);
  }
}

export async function resolveChips(taskIds: (number | string)[], customClient?: SupabaseClient<Database>): Promise<Map<number, ResolvedChip>> {
  const map = new Map<number, ResolvedChip>();
  if (!taskIds || taskIds.length === 0) return map;

  const numericIds = taskIds.map(Number);
  const supabase = getClient(customClient);
  const { data, error } = await supabase
    .from('tasks')
    .select('id, title, list_id, deleted_at')
    .in('id', numericIds);

  if (error) {
    console.error('Error resolving chips:', error);
  }

  const foundMap = new Map<number, any>((data || []).map((t) => [t.id, t]));

  for (const id of numericIds) {
    const found = foundMap.get(id);
    if (!found) {
      map.set(id, { id, title: 'Deleted task', list_id: null, state: 'gone' });
    } else if (found.deleted_at !== null) {
      map.set(id, { id, title: found.title, list_id: found.list_id, state: 'trash' });
    } else {
      map.set(id, { id, title: found.title, list_id: found.list_id, state: 'live' });
    }
  }

  return map;
}

export async function fetchBacklinks(targetTaskId: number | string, customClient?: SupabaseClient<Database>): Promise<TaskBacklink[]> {
  const supabase = getClient(customClient);
  const numericTargetId = Number(targetTaskId);
  const { data, error } = await supabase
    .from('task_links')
    .select(`
      source_task_id,
      tasks!task_links_source_task_id_fkey(
        id,
        title,
        deleted_at,
        list_id,
        lists(id, name)
      )
    `)
    .eq('target_task_id', numericTargetId);

  if (error) {
    console.error('Error fetching backlinks:', error);
    return [];
  }

  const backlinks: TaskBacklink[] = [];
  for (const item of (data || [])) {
    const src = item.tasks as any;
    if (src && src.deleted_at === null) {
      backlinks.push({
        source_task_id: src.id,
        source_task_title: src.title,
        list_id: src.list_id,
        list_name: src.lists?.name || 'Untitled List'
      });
    }
  }
  return backlinks;
}

export async function searchListTasks(
  listId: number | string,
  query: string,
  excludeId?: number | string,
  customClient?: SupabaseClient<Database>
): Promise<Array<{ id: number; title: string }>> {
  const supabase = getClient(customClient);
  const numericListId = Number(listId);
  let q = supabase
    .from('tasks')
    .select('id, title')
    .eq('list_id', numericListId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(8);

  if (query && query.trim()) {
    q = q.ilike('title', `%${query.trim()}%`);
  }

  if (excludeId !== undefined) {
    q = q.neq('id', Number(excludeId));
  }

  const { data, error } = await q;
  if (error) {
    console.error('Error searching tasks:', error);
    return [];
  }
  return (data || []) as Array<{ id: number; title: string }>;
}

// -------------------------------------------------------------
// TRASH MANAGEMENT
// -------------------------------------------------------------

export async function fetchTrash(customClient?: SupabaseClient<Database>): Promise<{
  lists: ListRecord[];
  tasks: Array<TaskRecord & { list_name: string; list_deleted_at: string | null }>;
}> {
  const supabase = getClient(customClient);

  // Trashed lists
  const { data: trashedLists, error: listsErr } = await supabase
    .from('lists')
    .select(LIST_COLUMNS)
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false });

  if (listsErr) throw listsErr;

  // Trashed tasks (including list name and list.deleted_at to check restore conflicts)
  const { data: trashedTasks, error: tasksErr } = await supabase
    .from('tasks')
    .select(`
      id, list_id, title, description_html, status, priority, position, deleted_at, trash_reason, created_at, updated_at,
      lists(name, deleted_at)
    `)
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false });

  if (tasksErr) throw tasksErr;

  const formattedTasks = (trashedTasks || []).map((t: any) => ({
    id: t.id,
    list_id: t.list_id,
    title: t.title,
    description_html: t.description_html,
    status: t.status,
    priority: t.priority,
    due_date: t.due_date ?? null,
    position: t.position,
    deleted_at: t.deleted_at,
    trash_reason: t.trash_reason,
    created_at: t.created_at,
    updated_at: t.updated_at,
    list_name: t.lists?.name || 'Untitled List',
    list_deleted_at: t.lists?.deleted_at ?? null
  }));

  return {
    lists: (trashedLists || []) as ListRecord[],
    tasks: formattedTasks
  };
}

export async function restoreListBundle(listId: number | string, customClient?: SupabaseClient<Database>): Promise<void> {
  const supabase = getClient(customClient);
  const numericListId = Number(listId);
  const now = new Date().toISOString();

  const { data: trashedLists, error: fetchErr } = await supabase
    .from('lists')
    .select('id, parent_list_id')
    .eq('trash_reason', 'list_deleted')
    .not('deleted_at', 'is', null);

  if (fetchErr) throw fetchErr;
  const targetIds = collectDescendantIds(
    numericListId,
    (trashedLists || []) as Array<{ id: number; parent_list_id: number | null }>
  );

  // 1. Restore list + any sub-lists trashed with it
  const { error: listErr } = await supabase
    .from('lists')
    .update({ deleted_at: null, trash_reason: null, updated_at: now })
    .in('id', targetIds);

  if (listErr) throw listErr;

  // 2. Restore tasks where list_id IN targetIds AND trash_reason = 'list_deleted'
  const { error: tasksErr } = await supabase
    .from('tasks')
    .update({ deleted_at: null, trash_reason: null, updated_at: now })
    .in('list_id', targetIds)
    .eq('trash_reason', 'list_deleted');

  if (tasksErr) throw tasksErr;
}

export async function restoreTask(taskId: number | string, customClient?: SupabaseClient<Database>): Promise<void> {
  const supabase = getClient(customClient);
  const numericTaskId = Number(taskId);

  // 1. Fetch task and its parent list
  const { data: task, error: fetchErr } = await supabase
    .from('tasks')
    .select('id, list_id, lists(deleted_at)')
    .eq('id', numericTaskId)
    .single();

  if (fetchErr || !task) throw new Error('Task not found');
  if ((task.lists as any)?.deleted_at !== null) {
    throw new Error('Restore the list first.');
  }

  // 2. Compute max position in list
  const { data: maxPosData } = await supabase
    .from('tasks')
    .select('position')
    .eq('list_id', task.list_id)
    .order('position', { ascending: false })
    .limit(1);

  const newPos = maxPosData && maxPosData.length > 0 ? (maxPosData[0].position || 0) + 1 : 1;

  // 3. Clear deleted_at, set new position
  const { error: updateErr } = await supabase
    .from('tasks')
    .update({
      deleted_at: null,
      trash_reason: null,
      position: newPos,
      updated_at: new Date().toISOString()
    })
    .eq('id', numericTaskId);

  if (updateErr) throw updateErr;
}

export async function deleteListPermanent(listId: number | string, customClient?: SupabaseClient<Database>): Promise<void> {
  const supabase = getClient(customClient);
  const numericListId = Number(listId);
  // Hard delete on lists cascades to tasks & task_links
  const { error } = await supabase
    .from('lists')
    .delete()
    .eq('id', numericListId);

  if (error) throw error;
}

export async function deleteTaskPermanent(taskId: number | string, customClient?: SupabaseClient<Database>): Promise<void> {
  const supabase = getClient(customClient);
  const numericTaskId = Number(taskId);
  // Hard delete on task cascades to task_links
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', numericTaskId);

  if (error) throw error;
}

export async function emptyTrash(customClient?: SupabaseClient<Database>): Promise<void> {
  const supabase = getClient(customClient);
  // Hard delete all trashed tasks and lists
  const { error: tasksErr } = await supabase
    .from('tasks')
    .delete()
    .not('deleted_at', 'is', null);

  if (tasksErr) throw tasksErr;

  const { error: listsErr } = await supabase
    .from('lists')
    .delete()
    .not('deleted_at', 'is', null);

  if (listsErr) throw listsErr;
}

export type DueTab = 'all' | 'today' | 'yesterday' | 'later' | 'due' | 'no_due';

export interface DueTabCursor {
  due_date: string | null;
  id: number;
}

export type DueTabTask = TaskRecord & { list_name: string };

function toLocalDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function fetchTasksByDueTab(
  tab: DueTab,
  cursor: DueTabCursor | null = null,
  limit = 20,
  statusFilters: TaskStatus[] = [],
  priorityFilters: TaskPriority[] = [],
  customClient?: SupabaseClient<Database>
): Promise<{ items: DueTabTask[]; nextCursor: DueTabCursor | null }> {
  const supabase = getClient(customClient);
  const now = new Date();
  const todayStr = toLocalDateStr(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayStr = toLocalDateStr(yesterday);

  let query = supabase
    .from('tasks')
    .select(
      'id, list_id, title, description_html, status, priority, due_date, position, deleted_at, trash_reason, created_at, updated_at, lists!inner(name, deleted_at)'
    )
    .is('deleted_at', null)
    .is('lists.deleted_at', null);

  if (statusFilters.length > 0) {
    query = query.in('status', statusFilters);
  }
  if (priorityFilters.length > 0) {
    query = query.in('priority', priorityFilters);
  }

  if (tab === 'all') {
    query = query.order('id', { ascending: false });
    if (cursor) {
      query = query.lt('id', cursor.id);
    }
  } else if (tab === 'today') {
    query = query.eq('due_date', todayStr).order('id', { ascending: true });
    if (cursor) {
      query = query.gt('id', cursor.id);
    }
  } else if (tab === 'yesterday') {
    query = query.eq('due_date', yesterdayStr).order('id', { ascending: true });
    if (cursor) {
      query = query.gt('id', cursor.id);
    }
  } else if (tab === 'later') {
    query = query
      .gt('due_date', todayStr)
      .order('due_date', { ascending: true })
      .order('id', { ascending: true });
    if (cursor && cursor.due_date) {
      query = query.or(
        `due_date.gt.${cursor.due_date},and(due_date.eq.${cursor.due_date},id.gt.${cursor.id})`
      );
    }
  } else if (tab === 'due') {
    query = query
      .lt('due_date', todayStr)
      .neq('status', 'done')
      .order('due_date', { ascending: true })
      .order('id', { ascending: true });
    if (cursor && cursor.due_date) {
      query = query.or(
        `due_date.gt.${cursor.due_date},and(due_date.eq.${cursor.due_date},id.gt.${cursor.id})`
      );
    }
  } else {
    query = query.is('due_date', null).order('id', { ascending: true });
    if (cursor) {
      query = query.gt('id', cursor.id);
    }
  }

  const { data, error } = await query.limit(limit + 1);
  if (error) throw error;

  const rows = (data || []) as unknown as Array<
    TaskRecord & { lists?: { name: string } | null }
  >;
  const hasMore = rows.length > limit;
  const pageRows = hasMore ? rows.slice(0, limit) : rows;

  const items: DueTabTask[] = pageRows.map((row) => {
    const { lists, ...task } = row;
    return {
      ...task,
      list_name: lists?.name ?? 'Untitled List'
    };
  });

  const last = items[items.length - 1];
  const nextCursor: DueTabCursor | null =
    hasMore && last
      ? { due_date: last.due_date, id: last.id }
      : null;

  return { items, nextCursor };
}

export interface CalendarTaskItem {
  id: number;
  list_id: number;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string;
}

/**
 * Fetches non-deleted tasks with a due_date within [startDate, endDate] (YYYY-MM-DD).
 */
export async function fetchTasksByDateRange(
  startDate: string,
  endDate: string,
  includeCompleted = false,
  customClient?: SupabaseClient<Database>
): Promise<CalendarTaskItem[]> {
  const supabase = getClient(customClient);
  let query = supabase
    .from('tasks')
    .select('id, list_id, title, status, priority, due_date')
    .is('deleted_at', null)
    .not('due_date', 'is', null)
    .gte('due_date', startDate)
    .lte('due_date', endDate)
    .order('due_date', { ascending: true })
    .order('id', { ascending: true });

  if (!includeCompleted) {
    query = query.not('status', 'in', '("done","cancelled")');
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching calendar tasks:', error);
    throw error;
  }
  return (data || []) as CalendarTaskItem[];
}

export interface WidgetTaskItem {
  id: number;
  list_id: number;
  list_name: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string;
}

export interface FetchWidgetTasksParams {
  startDate: string;
  endDate: string;
  listIds?: number[];
  includeOverdue?: boolean;
  limit?: number;
}

/**
 * Fetches active (non-done, non-cancelled) tasks with a due_date for the Home widget.
 */
export async function fetchWidgetTasks(
  params: FetchWidgetTasksParams,
  customClient?: SupabaseClient<Database>
): Promise<WidgetTaskItem[]> {
  const { startDate, endDate, listIds, includeOverdue = true, limit = 20 } = params;
  const supabase = getClient(customClient);

  let query = supabase
    .from('tasks')
    .select('id, list_id, title, status, priority, due_date, lists!inner(name, deleted_at)')
    .is('deleted_at', null)
    .is('lists.deleted_at', null)
    .not('due_date', 'is', null)
    .not('status', 'in', '("done","cancelled")')
    .lte('due_date', endDate)
    .order('due_date', { ascending: true })
    .order('id', { ascending: true });

  if (!includeOverdue) {
    query = query.gte('due_date', startDate);
  }

  if (listIds && listIds.length > 0) {
    query = query.in('list_id', listIds);
  }

  const { data, error } = await query.limit(limit);
  if (error) {
    console.error('Error fetching widget tasks:', error);
    throw error;
  }

  const rows = (data || []) as unknown as Array<
    Omit<WidgetTaskItem, 'list_name'> & { lists?: { name: string } | null }
  >;

  return rows.map((row) => {
    const { lists, ...task } = row;
    return {
      ...task,
      list_name: lists?.name ?? 'Untitled List'
    };
  });
}
