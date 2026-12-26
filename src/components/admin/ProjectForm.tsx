import { useState } from 'react';
import { ImagePlus, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import type { Category, Project, ProjectImage, ProjectStatus } from '@/types/database';
import {
  deleteStorageFiles,
  extractStoragePathFromUrl,
  uploadProjectImage,
  type ProjectPayload,
} from '@/services/adminService';
import { slugify } from '@/utils/slugify';

interface ProjectFormProps {
  mode: 'create' | 'edit';
  categories: Category[];
  initialProject?: Project;
  initialImages?: ProjectImage[];
  onSubmit: (payload: ProjectPayload, pendingScreenshots: File[]) => Promise<void>;
  onUploadScreenshot?: (file: File) => Promise<void>;
  onDeleteScreenshot?: (image: ProjectImage) => Promise<void>;
}

export function ProjectForm({
  mode,
  categories,
  initialProject,
  initialImages = [],
  onSubmit,
  onUploadScreenshot,
  onDeleteScreenshot,
}: ProjectFormProps) {
  const [title, setTitle] = useState(initialProject?.title ?? '');
  const [slug, setSlug] = useState(initialProject?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [shortDescription, setShortDescription] = useState(
    initialProject?.short_description ?? '',
  );
  const [description, setDescription] = useState(initialProject?.description ?? '');
  const [objectives, setObjectives] = useState(initialProject?.objectives ?? '');
  const [categoryId, setCategoryId] = useState(initialProject?.category_id ?? '');
  const [coverImage, setCoverImage] = useState<string | null>(
    initialProject?.cover_image ?? null,
  );
  const [techInput, setTechInput] = useState('');
  const [technologies, setTechnologies] = useState<string[]>(initialProject?.technologies ?? []);
  const [githubUrl, setGithubUrl] = useState(initialProject?.github_url ?? '');
  const [demoUrl, setDemoUrl] = useState(initialProject?.demo_url ?? '');
  const [status, setStatus] = useState<ProjectStatus>(initialProject?.status ?? 'draft');
  const [isFeatured, setIsFeatured] = useState(initialProject?.is_featured ?? false);

  const [pendingScreenshots, setPendingScreenshots] = useState<File[]>([]);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingShot, setUploadingShot] = useState(false);
  const [deletingShotId, setDeletingShotId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  }

  function addTech() {
    const cleaned = techInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    if (cleaned.length === 0) return;

    setTechnologies((prev) => {
      const existing = new Set(prev.map((t) => t.toLowerCase()));
      const additions = cleaned.filter((t) => !existing.has(t.toLowerCase()));
      return [...prev, ...additions];
    });
    setTechInput('');
  }

  function removeTech(tech: string) {
    setTechnologies((prev) => prev.filter((t) => t !== tech));
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setUploadingCover(true);
    try {
      const previousPath = extractStoragePathFromUrl(coverImage);
      const uploaded = await uploadProjectImage(file, 'covers');
      setCoverImage(uploaded.publicUrl);
      if (previousPath && mode === 'create') {
        await deleteStorageFiles([previousPath]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload cover image.');
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleRemoveCover() {
    const oldPath = extractStoragePathFromUrl(coverImage);
    setCoverImage(null);
    if (oldPath && mode === 'create') {
      await deleteStorageFiles([oldPath]);
    }
  }

  async function handleScreenshotChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setError(null);

    if (mode === 'edit' && onUploadScreenshot) {
      setUploadingShot(true);
      try {
        for (const file of files) {
          await onUploadScreenshot(file);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to upload screenshot.');
      } finally {
        setUploadingShot(false);
      }
      return;
    }

    setPendingScreenshots((prev) => [...prev, ...files]);
  }

  async function handleDeleteExistingShot(image: ProjectImage) {
    if (!onDeleteScreenshot) return;
    setError(null);
    setDeletingShotId(image.id);
    try {
      await onDeleteScreenshot(image);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete screenshot.');
    } finally {
      setDeletingShotId(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const finalSlug = slugify(slug || title);
    if (!title.trim()) {
      setError('Project title is required.');
      return;
    }
    if (!finalSlug) {
      setError('A valid URL slug is required.');
      return;
    }
    if (!shortDescription.trim()) {
      setError('Short description is required.');
      return;
    }
    if (!description.trim()) {
      setError('Full description is required.');
      return;
    }

    const trimmedGithub = githubUrl.trim();
    if (trimmedGithub && !/^https?:\/\//i.test(trimmedGithub)) {
      setError('GitHub URL must start with http:// or https://.');
      return;
    }
    const trimmedDemo = demoUrl.trim();
    if (trimmedDemo && !/^https?:\/\//i.test(trimmedDemo)) {
      setError('Live demo URL must start with http:// or https://.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          title: title.trim(),
          slug: finalSlug,
          short_description: shortDescription.trim(),
          description: description.trim(),
          objectives: objectives.trim() || null,
          category_id: categoryId || null,
          cover_image: coverImage,
          technologies,
          github_url: trimmedGithub || null,
          demo_url: trimmedDemo || null,
          status,
          is_featured: isFeatured,
        },
        pendingScreenshots,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          className="rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Core Metadata */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm space-y-5">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Basic Information</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="proj-title" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Project Title *
            </label>
            <input
              id="proj-title"
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. TaskFlow Kanban App"
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="proj-slug" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              URL Slug *
            </label>
            <input
              id="proj-slug"
              type="text"
              required
              maxLength={180}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="taskflow-kanban-app"
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm font-mono text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="proj-short" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Short Description * <span className="font-normal text-zinc-400">(max 320 chars)</span>
          </label>
          <textarea
            id="proj-short"
            rows={2}
            required
            maxLength={320}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Concise summary displayed on gallery cards."
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <label htmlFor="proj-desc" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Full Description *
          </label>
          <textarea
            id="proj-desc"
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain the architecture, problem solved, and key features..."
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <label htmlFor="proj-obj" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Objectives <span className="font-normal text-zinc-400">(optional)</span>
          </label>
          <textarea
            id="proj-obj"
            rows={3}
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
            placeholder="Goals, learning outcomes, or project milestones..."
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {/* Category, Tech, Links */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm space-y-5">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Classification &amp; Links</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="proj-cat" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Category
            </label>
            <select
              id="proj-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="proj-status" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Status
            </label>
            <select
              id="proj-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="draft">Draft (hidden from public)</option>
              <option value="published">Published (visible to everyone)</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700 text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500"
          />
          Feature this project on the homepage
        </label>

        <div>
          <label htmlFor="proj-tech" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Technologies
          </label>
          <div className="flex gap-2">
            <input
              id="proj-tech"
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTech();
                }
              }}
              placeholder="React, TypeScript, Supabase (Enter or comma-separated)"
              className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              type="button"
              onClick={addTech}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-3 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
          {technologies.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {technologies.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                >
                  {tech}
                  <button
                    type="button"
                    onClick={() => removeTech(tech)}
                    aria-label={`Remove ${tech}`}
                    className="rounded hover:bg-emerald-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="proj-github" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              GitHub Repository URL
            </label>
            <input
              id="proj-github"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username/repo"
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <label htmlFor="proj-demo" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Live Demo URL
            </label>
            <input
              id="proj-demo"
              type="url"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://my-project.vercel.app"
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>
      </div>

      {/* Media Uploads */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm space-y-6">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Images &amp; Screenshots</h2>

        {/* Cover Image */}
        <div>
          <p className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">Cover Image (max 5 MB)</p>
          {coverImage ? (
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
              <img
                src={coverImage}
                alt="Cover preview"
                className="aspect-[16/9] max-h-64 w-full object-cover"
              />
              <div className="absolute right-3 top-3 flex gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 shadow-sm hover:bg-white">
                  <Upload className="h-3.5 w-3.5" />
                  Replace
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => void handleCoverUpload(e)}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => void handleRemoveCover()}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-600/95 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/60 px-6 py-8 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40">
              {uploadingCover ? (
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600 dark:text-emerald-400" />
              ) : (
                <ImagePlus className="h-6 w-6 text-zinc-400" />
              )}
              <span className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {uploadingCover ? 'Uploading cover image...' : 'Click to upload cover image'}
              </span>
              <span className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">JPEG, PNG, WebP, or GIF up to 5 MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => void handleCoverUpload(e)}
                disabled={uploadingCover}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Screenshots */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Screenshots</p>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/70">
              {uploadingShot ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploadingShot ? 'Uploading...' : 'Add Screenshots'}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => void handleScreenshotChange(e)}
                disabled={uploadingShot}
                className="hidden"
              />
            </label>
          </div>

          {initialImages.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {initialImages.map((img) => (
                <div
                  key={img.id}
                  className="group relative overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800/80"
                >
                  <img
                    src={img.image_url}
                    alt={img.alt_text ?? 'Screenshot'}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <button
                    type="button"
                    disabled={deletingShotId === img.id}
                    onClick={() => void handleDeleteExistingShot(img)}
                    aria-label="Delete screenshot"
                    className="absolute right-1.5 top-1.5 rounded-md bg-rose-600 p-1 text-white opacity-90 shadow-sm transition hover:bg-rose-700 disabled:opacity-50"
                  >
                    {deletingShotId === img.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          {pendingScreenshots.length > 0 && (
            <div className="mt-3 space-y-1.5">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Queued to upload when project is created:
              </p>
              <div className="flex flex-wrap gap-2">
                {pendingScreenshots.map((file, idx) => (
                  <span
                    key={`${file.name}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 dark:bg-zinc-800/80 px-2.5 py-1 text-xs text-zinc-700 dark:text-zinc-300"
                  >
                    {file.name}
                    <button
                      type="button"
                      onClick={() =>
                        setPendingScreenshots((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove ${file.name}`}
                      className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {initialImages.length === 0 && pendingScreenshots.length === 0 && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">No screenshots added yet.</p>
          )}
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={submitting || uploadingCover || uploadingShot}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting
            ? mode === 'create'
              ? 'Creating project...'
              : 'Saving changes...'
            : mode === 'create'
              ? 'Create Project'
              : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
