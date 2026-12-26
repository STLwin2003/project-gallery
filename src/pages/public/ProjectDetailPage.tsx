import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  FolderCode,
  Github,
  LogIn,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import {
  fetchProjectBySlug,
  fetchRelatedProjects,
  type ProjectDetail,
  type ProjectWithDetails,
} from '@/services/projectsService';
import { hasUserLikedProject } from '@/services/likesService';
import { useAuth } from '@/hooks/useAuth';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { LikeButton } from '@/components/projects/LikeButton';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate } from '@/utils/formatDate';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const { user } = useAuth();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [related, setRelated] = useState<ProjectWithDetails[]>([]);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [likedByUser, setLikedByUser] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!slug) {
        setProject(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      setShowAuthPrompt(false);

      try {
        const data = await fetchProjectBySlug(slug);
        if (!active) return;

        setProject(data);
        if (data) {
          setActiveImage(data.cover_image ?? data.images[0]?.image_url ?? null);
          setLikeCount(data.like_count);
          const [relatedData, userLiked] = await Promise.all([
            fetchRelatedProjects(data.id, data.category_id, 3),
            user ? hasUserLikedProject(user.id, data.id) : Promise.resolve(false),
          ]);
          if (active) {
            setRelated(relatedData);
            setLikedByUser(userLiked);
          }
        } else {
          setRelated([]);
          setLikedByUser(false);
          setLikeCount(0);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load project.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [slug, user]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 h-5 w-32 animate-pulse rounded bg-zinc-200" />
        <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-zinc-200" />
        <div className="mt-6 h-8 w-2/3 animate-pulse rounded bg-zinc-200" />
        <div className="mt-3 h-4 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/80" />
        <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/80" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-5 py-4 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Project not found"
          description="This project may have been removed or is not yet published."
          action={
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
          }
        />
      </div>
    );
  }

  const galleryImages = [
    ...(project.cover_image
      ? [{ id: 'cover', url: project.cover_image, alt: `${project.title} cover` }]
      : []),
    ...project.images.map((img) => ({
      id: img.id,
      url: img.image_url,
      alt: img.alt_text ?? `${project.title} screenshot`,
    })),
  ];

  const returnPath = encodeURIComponent(location.pathname);

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/projects"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 transition hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      {/* Header */}
      <header className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {project.category && (
            <Link
              to={`/projects?category=${encodeURIComponent(project.category.slug)}`}
              className="rounded-full bg-emerald-50 dark:bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-100"
            >
              {project.category.name}
            </Link>
          )}
          {project.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(project.published_at ?? project.created_at)}
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-4xl">
          {project.title}
        </h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">{project.short_description}</p>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <LikeButton
            key={`${project.id}-${user?.id ?? 'guest'}-${likedByUser}`}
            projectId={project.id}
            initialLiked={likedByUser}
            initialCount={likeCount}
            onRequireAuth={() => setShowAuthPrompt(true)}
            onChange={(nextLiked, nextCount) => {
              setLikedByUser(nextLiked);
              setLikeCount(nextCount);
            }}
          />

          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Live Demo
              <ExternalLink className="h-4 w-4" />
            </a>
          )}

          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-4 py-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 transition hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
            >
              <Github className="h-4 w-4" />
              Source Code
            </a>
          )}
        </div>

        {showAuthPrompt && (
          <div
            className="mt-4 flex flex-col gap-3 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/15 p-4 text-sm text-emerald-900 sm:flex-row sm:items-center sm:justify-between"
            role="status"
          >
            <p>
              <strong>Sign in to like this project.</strong> Create a free account or log in to
              like projects and save them to your favorites.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                to={`/login?next=${returnPath}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <LogIn className="h-3.5 w-3.5" />
                Log in
              </Link>
              <Link
                to={`/register?next=${returnPath}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white dark:bg-[#101715] px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Sign up
              </Link>
              <button
                type="button"
                onClick={() => setShowAuthPrompt(false)}
                aria-label="Dismiss login prompt"
                className="rounded p-1 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Image & Screenshot Gallery */}
      <div className="mb-10 overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] shadow-sm">
        {activeImage ? (
          <img
            src={activeImage}
            alt={project.title}
            className="aspect-[16/9] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-100 to-emerald-50 text-zinc-400">
            <FolderCode className="h-14 w-14 text-emerald-300" />
            <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">No preview image uploaded</span>
          </div>
        )}

        {galleryImages.length > 1 && (
          <div className="flex gap-2 overflow-x-auto border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-3">
            {galleryImages.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImage(img.url)}
                className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  activeImage === img.url
                    ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Overview</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
          </section>

          {project.objectives && (
            <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Objectives</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-zinc-700 dark:text-zinc-300">
                {project.objectives}
              </p>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Technologies Used</h2>
            {project.technologies.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg bg-zinc-100 dark:bg-zinc-800/80 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">No technologies listed.</p>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Project Info</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500 dark:text-zinc-400">Category</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                  {project.category?.name ?? 'Uncategorized'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500 dark:text-zinc-400">Published</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                  {formatDate(project.published_at ?? project.created_at)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500 dark:text-zinc-400">Likes</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">{likeCount}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      {/* Related Projects */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-zinc-200 dark:border-zinc-800 pt-10">
          <h2 className="mb-6 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Related Projects
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProjectCard key={item.id} project={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
