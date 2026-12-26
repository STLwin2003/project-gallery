import { supabase } from '@/lib/supabase';
import type { Category, Project, ProjectImage } from '@/types/database';

export interface ProjectWithDetails extends Project {
  category: Category | null;
  like_count: number;
}

export interface ProjectDetail extends ProjectWithDetails {
  images: ProjectImage[];
}

export type ProjectSortOption = 'newest' | 'most_liked';

export interface FetchProjectsOptions {
  search?: string;
  categorySlug?: string;
  sort?: ProjectSortOption;
  page?: number;
  pageSize?: number;
}

export interface FetchProjectsResult {
  projects: ProjectWithDetails[];
  total: number;
  hasMore: boolean;
}

type ProjectRowWithCategory = Project & {
  categories: Category | Category[] | null;
};

function normalizeCategory(raw: Category | Category[] | null | undefined): Category | null {
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

async function attachLikeCounts(rows: ProjectRowWithCategory[]): Promise<ProjectWithDetails[]> {
  if (!supabase || rows.length === 0) {
    return rows.map((row) => ({
      ...row,
      category: normalizeCategory(row.categories),
      like_count: 0,
    }));
  }

  const projectIds = rows.map((r) => r.id);
  const { data: countsData, error: countsError } = await supabase.rpc('get_project_like_counts', {
    p_project_ids: projectIds,
  });

  const countMap = new Map<string, number>();
  if (!countsError && Array.isArray(countsData)) {
    for (const entry of countsData) {
      countMap.set(entry.project_id, Number(entry.like_count) || 0);
    }
  }

  return rows.map((row) => ({
    ...row,
    category: normalizeCategory(row.categories),
    like_count: countMap.get(row.id) ?? 0,
  }));
}

export async function fetchCategories(): Promise<Category[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }
  return (data ?? []) as Category[];
}

export async function fetchFeaturedProjects(limit = 3): Promise<ProjectWithDetails[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('projects')
    .select('*, categories(*)')
    .eq('status', 'published')
    .eq('is_featured', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return attachLikeCounts((data ?? []) as unknown as ProjectRowWithCategory[]);
}

export async function fetchLatestProjects(limit = 6): Promise<ProjectWithDetails[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('projects')
    .select('*, categories(*)')
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return attachLikeCounts((data ?? []) as unknown as ProjectRowWithCategory[]);
}

export async function fetchPublishedProjects(
  options: FetchProjectsOptions = {},
): Promise<FetchProjectsResult> {
  if (!supabase) {
    return { projects: [], total: 0, hasMore: false };
  }

  const { search = '', categorySlug = '', sort = 'newest', page = 1, pageSize = 9 } = options;

  let categoryId: string | null = null;
  if (categorySlug.trim()) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', categorySlug.trim())
      .maybeSingle();

    if (!cat) {
      return { projects: [], total: 0, hasMore: false };
    }
    categoryId = cat.id;
  }

  let query = supabase
    .from('projects')
    .select('*, categories(*)', { count: 'exact' })
    .eq('status', 'published');

  if (categoryId) {
    query = query.eq('category_id', categoryId);
  }

  if (search.trim()) {
    const term = search.trim().replace(/[%,]/g, '');
    query = query.ilike('title', `%${term}%`);
  }

  query = query
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (sort === 'most_liked') {
    const { data, error, count } = await query;
    if (error) throw new Error(error.message);

    const enriched = await attachLikeCounts((data ?? []) as unknown as ProjectRowWithCategory[]);
    enriched.sort((a, b) => {
      if (b.like_count !== a.like_count) return b.like_count - a.like_count;
      const dateA = new Date(a.published_at ?? a.created_at).getTime();
      const dateB = new Date(b.published_at ?? b.created_at).getTime();
      return dateB - dateA;
    });

    const end = page * pageSize;
    const total = count ?? enriched.length;
    return {
      projects: enriched.slice(0, end),
      total,
      hasMore: end < total,
    };
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  const enriched = await attachLikeCounts((data ?? []) as unknown as ProjectRowWithCategory[]);
  const total = count ?? enriched.length;

  return {
    projects: enriched,
    total,
    hasMore: to + 1 < total,
  };
}

export async function fetchProjectBySlug(slug: string): Promise<ProjectDetail | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('projects')
    .select('*, categories(*)')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) return null;

  const [withLikes] = await attachLikeCounts([data as unknown as ProjectRowWithCategory]);

  const { data: imagesData, error: imagesError } = await supabase
    .from('project_images')
    .select('*')
    .eq('project_id', withLikes.id)
    .order('display_order', { ascending: true });

  if (imagesError) {
    throw new Error(imagesError.message);
  }

  return {
    ...withLikes,
    images: (imagesData ?? []) as ProjectImage[],
  };
}

export async function fetchRelatedProjects(
  projectId: string,
  categoryId: string | null,
  limit = 3,
): Promise<ProjectWithDetails[]> {
  if (!supabase) return [];

  let query = supabase
    .from('projects')
    .select('*, categories(*)')
    .eq('status', 'published')
    .neq('id', projectId);

  if (categoryId) {
    query = query.eq('category_id', categoryId);
  }

  const { data, error } = await query
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return attachLikeCounts((data ?? []) as unknown as ProjectRowWithCategory[]);
}
