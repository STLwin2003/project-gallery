import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownWideNarrow, Loader2, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  fetchCategories,
  fetchPublishedProjects,
  type ProjectSortOption,
  type ProjectWithDetails,
} from '@/services/projectsService';
import type { Category } from '@/types/database';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectCardSkeleton } from '@/components/projects/ProjectCardSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { useLanguage } from '@/hooks/useLanguage';

const PAGE_SIZE = 9;

export function ProjectsPage() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get('q') ?? '';
  const urlCategory = searchParams.get('category') ?? '';
  const urlSort = (searchParams.get('sort') === 'most_liked' ? 'most_liked' : 'newest') as ProjectSortOption;

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<ProjectWithDetails[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        // Categories filter gracefully degrades if fetch fails
      });
    return () => {
      active = false;
    };
  }, []);

  const loadProjects = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const result = await fetchPublishedProjects({
          search: urlSearch,
          categorySlug: urlCategory,
          sort: urlSort,
          page: targetPage,
          pageSize: PAGE_SIZE,
        });

        if (append && urlSort !== 'most_liked') {
          setProjects((prev) => [...prev, ...result.projects]);
        } else {
          setProjects(result.projects);
        }
        setTotal(result.total);
        setHasMore(result.hasMore);
        setPage(targetPage);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load projects.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [urlSearch, urlCategory, urlSort],
  );

  useEffect(() => {
    void loadProjects(1, false);
  }, [loadProjects]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next, { replace: true });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam('q', searchInput.trim());
  }

  function clearFilters() {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  }

  const hasActiveFilters = Boolean(urlSearch || urlCategory || urlSort !== 'newest');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          {t.projects.title}
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">{t.projects.subtitle}</p>
      </div>

      {/* Controls Bar */}
      <div className="mb-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.projects.searchPlaceholder}
              aria-label={t.projects.searchPlaceholder}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] py-2 pl-9 pr-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-400" />
              <select
                value={urlCategory}
                onChange={(e) => updateParam('category', e.target.value)}
                aria-label="Filter by category"
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] py-2 pl-9 pr-8 text-sm text-zinc-700 dark:text-zinc-300 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="">{t.projects.allCategories}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex items-center">
              <ArrowDownWideNarrow className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-400" />
              <select
                value={urlSort}
                onChange={(e) => updateParam('sort', e.target.value)}
                aria-label="Sort projects"
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] py-2 pl-9 pr-8 text-sm text-zinc-700 dark:text-zinc-300 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="newest">{t.projects.sortNewest}</option>
                <option value="most_liked">{t.projects.sortMostLiked}</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 px-3 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 transition hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" />
                {t.projects.reset}
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}

      {!loading && !error && (
        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          {t.projects.showing}{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{projects.length}</span>{' '}
          {t.projects.of}{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{total}</span>{' '}
          {total === 1 ? t.projects.projectSingular : t.projects.projectPlural}
        </p>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      ) : projects.length > 0 ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => void loadProjects(page + 1, true)}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-5 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 shadow-xs transition hover:bg-zinc-50 dark:hover:bg-zinc-800/70 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                {loadingMore ? t.projects.loading : t.projects.loadMore}
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title={hasActiveFilters ? 'No matching projects found' : 'No published projects yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search term or clearing the category filter.'
              : 'Once projects are published from the Admin Dashboard in Phase 6, they will show up here.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Clear filters
              </button>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
