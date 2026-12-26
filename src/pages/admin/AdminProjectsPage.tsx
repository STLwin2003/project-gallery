import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Heart,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import {
  deleteProject,
  fetchAdminProjects,
  toggleProjectFeatured,
  toggleProjectStatus,
} from '@/services/adminService';
import { fetchCategories, type ProjectWithDetails } from '@/services/projectsService';
import type { Category, ProjectStatus } from '@/types/database';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { formatDate } from '@/utils/formatDate';

const statusBadgeStyles: Record<ProjectStatus, string> = {
  published: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
  draft: 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
  archived: 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800',
};

export function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectWithDetails[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectWithDetails | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projData, catData] = await Promise.all([
        fetchAdminProjects({ search, categoryId, status: statusFilter }),
        fetchCategories(),
      ]);
      setProjects(projData);
      setCategories(catData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, statusFilter]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  async function handleToggleStatus(project: ProjectWithDetails) {
    const nextStatus: ProjectStatus = project.status === 'published' ? 'draft' : 'published';
    setBusyId(project.id);
    setError(null);
    try {
      await toggleProjectStatus(project.id, nextStatus);
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, status: nextStatus } : p)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleFeatured(project: ProjectWithDetails) {
    const nextFeatured = !project.is_featured;
    setBusyId(project.id);
    setError(null);
    try {
      await toggleProjectFeatured(project.id, nextFeatured);
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, is_featured: nextFeatured } : p)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update featured flag.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteProject(deleteTarget.id, deleteTarget.cover_image);
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Manage Projects</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Create, edit, publish, feature, or delete portfolio projects.
          </p>
        </div>
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-label="Filter by category"
          className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 focus:border-emerald-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | 'all')}
          aria-label="Filter by status"
          className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 focus:border-emerald-500 focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {error && (
        <div
          className="rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-600 dark:text-emerald-400" />
          </div>
        ) : projects.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">No projects found</p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Create your first project to start populating your portfolio.
            </p>
            <Link
              to="/admin/projects/new"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Create Project
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Project</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Likes</th>
                  <th className="px-4 py-3 font-semibold">Updated</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-zinc-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={busyId === project.id}
                          onClick={() => void handleToggleFeatured(project)}
                          title={project.is_featured ? 'Unfeature project' : 'Feature project'}
                          className={`rounded p-1 transition ${
                            project.is_featured
                              ? 'text-amber-500 hover:bg-amber-50'
                              : 'text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-500'
                          }`}
                        >
                          <Star
                            className={`h-4 w-4 ${project.is_featured ? 'fill-current' : ''}`}
                          />
                        </button>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">{project.title}</p>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">/{project.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-zinc-600 dark:text-zinc-400">
                      {project.category?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={busyId === project.id}
                        onClick={() => void handleToggleStatus(project)}
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize transition hover:opacity-80 ${statusBadgeStyles[project.status]}`}
                      >
                        {project.status}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-zinc-600 dark:text-zinc-400 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5 text-rose-500" />
                        {project.like_count}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {formatDate(project.updated_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {project.status === 'published' && (
                          <Link
                            to={`/projects/${project.slug}`}
                            target="_blank"
                            title="Preview public page"
                            className="rounded-lg p-1.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        )}
                        <Link
                          to={`/admin/projects/${project.id}/edit`}
                          title="Edit project"
                          className="rounded-lg p-1.5 text-zinc-500 dark:text-zinc-400 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(project)}
                          title="Delete project"
                          className="rounded-lg p-1.5 text-zinc-500 dark:text-zinc-400 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete project?"
        description={
          deleteTarget
            ? `This will permanently delete "${deleteTarget.title}", its associated likes, notifications, and uploaded images from Supabase Storage.`
            : ''
        }
        confirmLabel="Delete project"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
