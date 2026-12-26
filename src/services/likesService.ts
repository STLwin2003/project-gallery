import { supabase } from '@/lib/supabase';
import type { Category, Project } from '@/types/database';
import type { ProjectWithDetails } from './projectsService';

export interface LikeToggleResult {
  liked: boolean;
  likeCount: number;
}

type LikedProjectJoinRow = {
  created_at: string;
  projects: (Project & { categories: Category | Category[] | null }) | null;
};

function normalizeCategory(raw: Category | Category[] | null | undefined): Category | null {
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

export async function hasUserLikedProject(userId: string, projectId: string): Promise<boolean> {
  if (!supabase) return false;

  const { data, error } = await supabase
    .from('likes')
    .select('id')
    .eq('user_id', userId)
    .eq('project_id', projectId)
    .maybeSingle();

  if (error) {
    return false;
  }
  return Boolean(data);
}

export async function likeProject(projectId: string): Promise<LikeToggleResult> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase.rpc('like_project', {
    p_project_id: projectId,
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    liked: Boolean(data?.liked ?? true),
    likeCount: Number(data?.like_count ?? 0),
  };
}

export async function unlikeProject(projectId: string): Promise<LikeToggleResult> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase.rpc('unlike_project', {
    p_project_id: projectId,
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    liked: Boolean(data?.liked ?? false),
    likeCount: Number(data?.like_count ?? 0),
  };
}

export async function fetchMyLikedProjects(userId: string): Promise<ProjectWithDetails[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('likes')
    .select('created_at, projects(*, categories(*))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as LikedProjectJoinRow[];
  const projects = rows
    .map((row) => row.projects)
    .filter((p): p is Project & { categories: Category | Category[] | null } => p !== null);

  if (projects.length === 0) return [];

  const projectIds = projects.map((p) => p.id);
  const { data: countsData } = await supabase.rpc('get_project_like_counts', {
    p_project_ids: projectIds,
  });

  const countMap = new Map<string, number>();
  if (Array.isArray(countsData)) {
    for (const entry of countsData) {
      countMap.set(entry.project_id, Number(entry.like_count) || 0);
    }
  }

  return projects.map((project) => ({
    ...project,
    category: normalizeCategory(project.categories),
    like_count: countMap.get(project.id) ?? 0,
  }));
}
