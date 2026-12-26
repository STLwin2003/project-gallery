import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { fetchMyLikedProjects, unlikeProject } from '@/services/likesService';
import type { ProjectWithDetails } from '@/services/projectsService';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectCardSkeleton } from '@/components/projects/ProjectCardSkeleton';
import { EmptyState } from '@/components/common/EmptyState';

export function MyLikesPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!user) {
        setProjects([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await fetchMyLikedProjects(user.id);
        if (active) setProjects(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load liked projects.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [user]);

  async function handleUnlike(projectId: string) {
    if (removingId) return;
    setRemovingId(projectId);
    setError(null);

    try {
      await unlikeProject(projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove like.');
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">My Liked Projects</h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Projects you&apos;ve bookmarked with a like across ProjectHub.
          </p>
        </div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700"
        >
          Browse gallery <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {error && (
        <div
          className="mb-6 rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
          role="alert"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      ) : projects.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div key={project.id} className="flex flex-col gap-2">
              <ProjectCard project={project} />
              <button
                type="button"
                disabled={removingId === project.id}
                onClick={() => void handleUnlike(project.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Heart className="h-3.5 w-3.5 fill-current text-rose-500" />
                {removingId === project.id ? 'Removing...' : 'Remove like'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Heart className="h-6 w-6 text-rose-500" />}
          title="No liked projects yet"
          description="Explore the project gallery and click Like on the projects you enjoy."
          action={
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Browse Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      )}
    </div>
  );
}
