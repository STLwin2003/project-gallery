import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import {
  addProjectImage,
  createProject,
  deleteProjectImage,
  fetchAdminProjectById,
  updateProject,
  type ProjectPayload,
} from '@/services/adminService';
import { fetchCategories } from '@/services/projectsService';
import type { Category, Project, ProjectImage } from '@/types/database';
import { ProjectForm } from '@/components/admin/ProjectForm';

export function AdminProjectFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState<Category[]>([]);
  const [project, setProject] = useState<Project | undefined>(undefined);
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const catData = await fetchCategories();
        if (!active) return;
        setCategories(catData);

        if (id) {
          const result = await fetchAdminProjectById(id);
          if (!active) return;
          if (!result) {
            setError('Project not found.');
          } else {
            setProject(result.project);
            setImages(result.images);
          }
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load form data.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(payload: ProjectPayload, pendingScreenshots: File[]) {
    if (isEdit && id && project) {
      await updateProject(id, payload, project.status);
      navigate('/admin/projects');
      return;
    }

    const created = await createProject(payload);
    for (let i = 0; i < pendingScreenshots.length; i += 1) {
      await addProjectImage(created.id, pendingScreenshots[i], `${created.title} screenshot`, i);
    }
    navigate('/admin/projects');
  }

  async function handleUploadScreenshot(file: File) {
    if (!id) return;
    const inserted = await addProjectImage(
      id,
      file,
      `${project?.title ?? 'Project'} screenshot`,
      images.length,
    );
    setImages((prev) => [...prev, inserted]);
  }

  async function handleDeleteScreenshot(image: ProjectImage) {
    await deleteProjectImage(image);
    setImages((prev) => prev.filter((img) => img.id !== image.id));
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/admin/projects"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          {isEdit ? 'Edit Project' : 'Create New Project'}
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {isEdit
            ? 'Update project details, images, and publication status.'
            : 'Add a new project to your ProjectHub portfolio.'}
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715]">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-600 dark:text-emerald-400" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
      ) : (
        <ProjectForm
          mode={isEdit ? 'edit' : 'create'}
          categories={categories}
          initialProject={project}
          initialImages={images}
          onSubmit={handleSubmit}
          onUploadScreenshot={isEdit ? handleUploadScreenshot : undefined}
          onDeleteScreenshot={isEdit ? handleDeleteScreenshot : undefined}
        />
      )}
    </div>
  );
}
