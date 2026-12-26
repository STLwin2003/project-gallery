import { supabase } from '@/lib/supabase';
import type {
  Category,
  Notification,
  Project,
  ProjectImage,
  ProjectStatus,
} from '@/types/database';
import type { ProjectWithDetails } from './projectsService';

const BUCKET = 'project-images';
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export interface UploadedImage {
  publicUrl: string;
  storagePath: string;
}

export interface AdminProjectFilters {
  search?: string;
  categoryId?: string;
  status?: ProjectStatus | 'all';
}

export interface ProjectPayload {
  title: string;
  slug: string;
  short_description: string;
  description: string;
  objectives: string | null;
  category_id: string | null;
  cover_image: string | null;
  technologies: string[];
  github_url: string | null;
  demo_url: string | null;
  status: ProjectStatus;
  is_featured: boolean;
}

export interface CategoryWithCount extends Category {
  project_count: number;
}

export interface AdminDashboardStats {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  archivedProjects: number;
  totalUsers: number;
  totalLikes: number;
  unreadNotifications: number;
  topProjects: Array<{ id: string; title: string; slug: string; like_count: number }>;
  recentNotifications: Notification[];
}

type ProjectRowWithCategory = Project & {
  categories: Category | Category[] | null;
};

function normalizeCategory(raw: Category | Category[] | null | undefined): Category | null {
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

export function extractStoragePathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length));
}

export async function uploadProjectImage(
  file: File,
  folder: 'covers' | 'screenshots' = 'screenshots',
): Promise<UploadedImage> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Unsupported file type. Please upload a JPEG, PNG, WebP, or GIF image.');
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Image is too large. Maximum file size is 5 MB.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const uniqueName = `${crypto.randomUUID()}.${ext}`;
  const storagePath = `${folder}/${uniqueName}`;

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return {
    publicUrl: data.publicUrl,
    storagePath,
  };
}

export async function deleteStorageFiles(paths: string[]): Promise<void> {
  if (!supabase || paths.length === 0) return;
  const cleanPaths = paths.filter((p) => p.trim().length > 0);
  if (cleanPaths.length === 0) return;
  await supabase.storage.from(BUCKET).remove(cleanPaths);
}

export async function fetchAdminDashboardStats(): Promise<AdminDashboardStats> {
  if (!supabase) {
    return {
      totalProjects: 0,
      publishedProjects: 0,
      draftProjects: 0,
      archivedProjects: 0,
      totalUsers: 0,
      totalLikes: 0,
      unreadNotifications: 0,
      topProjects: [],
      recentNotifications: [],
    };
  }

  const [projectsRes, usersRes, likesRes, unreadRes, recentNotifRes] = await Promise.all([
    supabase.from('projects').select('id, title, slug, status'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('likes').select('project_id'),
    supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false),
    supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const projects = projectsRes.data ?? [];
  const likes = likesRes.data ?? [];

  const likeMap = new Map<string, number>();
  for (const row of likes) {
    likeMap.set(row.project_id, (likeMap.get(row.project_id) ?? 0) + 1);
  }

  const topProjects = projects
    .map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      like_count: likeMap.get(p.id) ?? 0,
    }))
    .sort((a, b) => b.like_count - a.like_count)
    .slice(0, 5);

  return {
    totalProjects: projects.length,
    publishedProjects: projects.filter((p) => p.status === 'published').length,
    draftProjects: projects.filter((p) => p.status === 'draft').length,
    archivedProjects: projects.filter((p) => p.status === 'archived').length,
    totalUsers: usersRes.count ?? 0,
    totalLikes: likes.length,
    unreadNotifications: unreadRes.count ?? 0,
    topProjects,
    recentNotifications: (recentNotifRes.data ?? []) as Notification[],
  };
}

export async function fetchAdminProjects(
  filters: AdminProjectFilters = {},
): Promise<ProjectWithDetails[]> {
  if (!supabase) return [];

  let query = supabase
    .from('projects')
    .select('*, categories(*)')
    .order('updated_at', { ascending: false });

  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }
  if (filters.categoryId) {
    query = query.eq('category_id', filters.categoryId);
  }
  if (filters.search?.trim()) {
    const term = filters.search.trim().replace(/[%,]/g, '');
    query = query.ilike('title', `%${term}%`);
  }

  const [projectsRes, likesRes] = await Promise.all([
    query,
    supabase.from('likes').select('project_id'),
  ]);

  if (projectsRes.error) {
    throw new Error(projectsRes.error.message);
  }

  const likeMap = new Map<string, number>();
  for (const row of likesRes.data ?? []) {
    likeMap.set(row.project_id, (likeMap.get(row.project_id) ?? 0) + 1);
  }

  const rows = (projectsRes.data ?? []) as unknown as ProjectRowWithCategory[];
  return rows.map((row) => ({
    ...row,
    category: normalizeCategory(row.categories),
    like_count: likeMap.get(row.id) ?? 0,
  }));
}

export async function fetchAdminProjectById(
  id: string,
): Promise<{ project: Project; images: ProjectImage[] } | null> {
  if (!supabase) return null;

  const [projectRes, imagesRes] = await Promise.all([
    supabase.from('projects').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('project_images')
      .select('*')
      .eq('project_id', id)
      .order('display_order', { ascending: true }),
  ]);

  if (projectRes.error) {
    throw new Error(projectRes.error.message);
  }
  if (!projectRes.data) return null;

  return {
    project: projectRes.data,
    images: (imagesRes.data ?? []) as ProjectImage[],
  };
}

export async function createProject(payload: ProjectPayload): Promise<Project> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const publishedAt = payload.status === 'published' ? new Date().toISOString() : null;
  const { data, error } = await supabase
    .from('projects')
    .insert({
      ...payload,
      published_at: publishedAt,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function updateProject(
  id: string,
  payload: ProjectPayload,
  previousStatus?: ProjectStatus,
): Promise<Project> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const updateData: ProjectPayload & { published_at?: string | null } = { ...payload };
  if (payload.status === 'published' && previousStatus !== 'published') {
    updateData.published_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from('projects')
    .update(updateData)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function toggleProjectStatus(id: string, status: ProjectStatus): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const updates: { status: ProjectStatus; published_at?: string } = { status };
  if (status === 'published') {
    updates.published_at = new Date().toISOString();
  }

  const { error } = await supabase.from('projects').update(updates).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function toggleProjectFeatured(id: string, isFeatured: boolean): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('projects')
    .update({ is_featured: isFeatured })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteProject(projectId: string, coverImage: string | null): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  // Gather storage paths before deleting project (DB cascade removes project_images rows)
  const { data: imageRows } = await supabase
    .from('project_images')
    .select('storage_path')
    .eq('project_id', projectId);

  const storagePaths: string[] = (imageRows ?? []).map((r) => r.storage_path);
  const coverPath = extractStoragePathFromUrl(coverImage);
  if (coverPath) {
    storagePaths.push(coverPath);
  }

  const { error } = await supabase.from('projects').delete().eq('id', projectId);
  if (error) throw new Error(error.message);

  // Best-effort cleanup of storage objects
  if (storagePaths.length > 0) {
    await deleteStorageFiles(storagePaths);
  }
}

export async function addProjectImage(
  projectId: string,
  file: File,
  altText: string,
  displayOrder: number,
): Promise<ProjectImage> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const uploaded = await uploadProjectImage(file, 'screenshots');

  const { data, error } = await supabase
    .from('project_images')
    .insert({
      project_id: projectId,
      image_url: uploaded.publicUrl,
      storage_path: uploaded.storagePath,
      alt_text: altText.trim() || null,
      display_order: displayOrder,
    })
    .select('*')
    .single();

  if (error) {
    await deleteStorageFiles([uploaded.storagePath]);
    throw new Error(error.message);
  }

  return data;
}

export async function deleteProjectImage(image: ProjectImage): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase.from('project_images').delete().eq('id', image.id);
  if (error) throw new Error(error.message);

  await deleteStorageFiles([image.storage_path]);
}

// --- Category CRUD ---

export async function fetchCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  if (!supabase) return [];

  const [catRes, projRes] = await Promise.all([
    supabase.from('categories').select('*').order('name', { ascending: true }),
    supabase.from('projects').select('category_id'),
  ]);

  if (catRes.error) throw new Error(catRes.error.message);

  const countMap = new Map<string, number>();
  for (const row of projRes.data ?? []) {
    if (row.category_id) {
      countMap.set(row.category_id, (countMap.get(row.category_id) ?? 0) + 1);
    }
  }

  return (catRes.data ?? []).map((cat) => ({
    ...cat,
    project_count: countMap.get(cat.id) ?? 0,
  }));
}

export async function createCategory(payload: {
  name: string;
  slug: string;
  description: string | null;
}): Promise<Category> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase.from('categories').insert(payload).select('*').single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateCategory(
  id: string,
  payload: { name: string; slug: string; description: string | null },
): Promise<Category> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('categories')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteCategory(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { count } = await supabase
    .from('projects')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', id);

  if ((count ?? 0) > 0) {
    throw new Error(
      `Cannot delete this category because ${count} project${count === 1 ? '' : 's'} still use it. Reassign those projects first.`,
    );
  }

  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
