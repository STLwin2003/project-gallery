import { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Tags, Trash2, X } from 'lucide-react';
import {
  createCategory,
  deleteCategory,
  fetchCategoriesWithCounts,
  updateCategory,
  type CategoryWithCount,
} from '@/services/adminService';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { slugify } from '@/utils/slugify';

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CategoryWithCount | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCategoriesWithCounts();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  function resetForm() {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
  }

  function startEdit(category: CategoryWithCount) {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description ?? '');
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const finalName = name.trim();
    const finalSlug = slugify(slug || finalName);
    if (!finalName || !finalSlug) {
      setError('Category name and slug are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateCategory(editingId, {
          name: finalName,
          slug: finalSlug,
          description: description.trim() || null,
        });
      } else {
        await createCategory({
          name: finalName,
          slug: finalSlug,
          description: description.trim() || null,
        });
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete category.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Manage Categories</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Organize your portfolio projects. Categories still in use cannot be deleted until
          projects are reassigned.
        </p>
      </div>

      {error && (
        <div
          className="rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {editingId ? 'Edit Category' : 'Add Category'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-800"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            )}
          </div>

          <div>
            <label htmlFor="cat-name" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Name *
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g. Web Apps"
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="cat-slug" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Slug *
            </label>
            <input
              id="cat-slug"
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="web-apps"
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm font-mono focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="cat-desc" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Description
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary for this category..."
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
          </button>
        </form>

        {/* List */}
        <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] shadow-sm lg:col-span-2">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600 dark:text-emerald-400" />
            </div>
          ) : categories.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No categories yet. Create one using the form.
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {categories.map((cat) => (
                <li
                  key={cat.id}
                  className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-zinc-50/70"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Tags className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{cat.name}</p>
                        <span className="rounded bg-zinc-100 dark:bg-zinc-800/80 px-1.5 py-0.5 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                          {cat.slug}
                        </span>
                        <span className="rounded-full bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          {cat.project_count}{' '}
                          {cat.project_count === 1 ? 'project' : 'projects'}
                        </span>
                      </div>
                      {cat.description && (
                        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{cat.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      title="Edit category"
                      className="rounded-lg p-1.5 text-zinc-500 dark:text-zinc-400 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      disabled={cat.project_count > 0}
                      title={
                        cat.project_count > 0
                          ? 'Cannot delete while projects use this category'
                          : 'Delete category'
                      }
                      className="rounded-lg p-1.5 text-zinc-500 dark:text-zinc-400 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete category?"
        description={
          deleteTarget
            ? `Permanently delete the "${deleteTarget.name}" category? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete category"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
