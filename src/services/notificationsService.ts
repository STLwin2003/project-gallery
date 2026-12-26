import { supabase } from '@/lib/supabase';
import type { Notification } from '@/types/database';

export interface NotificationWithProject extends Notification {
  project: {
    id: string;
    title: string;
    slug: string;
  } | null;
}

type NotificationJoinRow = Notification & {
  projects:
    | { id: string; title: string; slug: string }
    | Array<{ id: string; title: string; slug: string }>
    | null;
};

export interface AnalyticsData {
  totals: {
    projects: number;
    published: number;
    draft: number;
    archived: number;
    users: number;
    likes: number;
  };
  likesByProject: Array<{ id: string; title: string; slug: string; likes: number }>;
  projectsByCategory: Array<{ name: string; count: number }>;
  likesLast14Days: Array<{ date: string; label: string; count: number }>;
}

function normalizeProject(raw: NotificationJoinRow['projects']) {
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

export async function fetchNotifications(recipientId: string): Promise<NotificationWithProject[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('notifications')
    .select('*, projects(id, title, slug)')
    .eq('recipient_id', recipientId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as unknown as NotificationJoinRow[];
  return rows.map((row) => ({
    ...row,
    project: normalizeProject(row.projects),
  }));
}

export async function fetchUnreadNotificationCount(recipientId: string): Promise<number> {
  if (!supabase) return 0;

  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('recipient_id', recipientId)
    .eq('is_read', false);

  if (error) return 0;
  return count ?? 0;
}

export async function markNotificationAsRead(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function markAllNotificationsAsRead(recipientId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', recipientId)
    .eq('is_read', false);
  if (error) throw new Error(error.message);
}

export async function deleteNotification(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('notifications').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchAnalyticsData(): Promise<AnalyticsData> {
  if (!supabase) {
    return {
      totals: { projects: 0, published: 0, draft: 0, archived: 0, users: 0, likes: 0 },
      likesByProject: [],
      projectsByCategory: [],
      likesLast14Days: [],
    };
  }

  const [projectsRes, categoriesRes, likesRes, usersRes] = await Promise.all([
    supabase.from('projects').select('id, title, slug, status, category_id'),
    supabase.from('categories').select('id, name'),
    supabase.from('likes').select('project_id, created_at'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
  ]);

  if (projectsRes.error) throw new Error(projectsRes.error.message);
  if (likesRes.error) throw new Error(likesRes.error.message);

  const projects = projectsRes.data ?? [];
  const categories = categoriesRes.data ?? [];
  const likes = likesRes.data ?? [];

  // Likes per project
  const projectLikeMap = new Map<string, number>();
  for (const l of likes) {
    projectLikeMap.set(l.project_id, (projectLikeMap.get(l.project_id) ?? 0) + 1);
  }
  const likesByProject = projects
    .map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      likes: projectLikeMap.get(p.id) ?? 0,
    }))
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 8);

  // Projects per category
  const categoryNameMap = new Map<string, string>();
  for (const c of categories) {
    categoryNameMap.set(c.id, c.name);
  }
  const categoryCountMap = new Map<string, number>();
  for (const p of projects) {
    const label = p.category_id ? (categoryNameMap.get(p.category_id) ?? 'Uncategorized') : 'Uncategorized';
    categoryCountMap.set(label, (categoryCountMap.get(label) ?? 0) + 1);
  }
  const projectsByCategory = Array.from(categoryCountMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Likes over the last 14 days
  const days: Array<{ date: string; label: string; count: number }> = [];
  const dayCountMap = new Map<string, number>();
  const now = new Date();
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    days.push({ date: key, label, count: 0 });
    dayCountMap.set(key, 0);
  }
  for (const l of likes) {
    const key = new Date(l.created_at).toISOString().slice(0, 10);
    if (dayCountMap.has(key)) {
      dayCountMap.set(key, (dayCountMap.get(key) ?? 0) + 1);
    }
  }
  const likesLast14Days = days.map((d) => ({
    ...d,
    count: dayCountMap.get(d.date) ?? 0,
  }));

  return {
    totals: {
      projects: projects.length,
      published: projects.filter((p) => p.status === 'published').length,
      draft: projects.filter((p) => p.status === 'draft').length,
      archived: projects.filter((p) => p.status === 'archived').length,
      users: usersRes.count ?? 0,
      likes: likes.length,
    },
    likesByProject,
    projectsByCategory,
    likesLast14Days,
  };
}
