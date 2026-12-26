import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  FolderKanban,
  Github,
  Globe,
  Mail,
  ShieldCheck,
  Tag,
  Terminal,
} from 'lucide-react';
import {
  fetchCategories,
  fetchFeaturedProjects,
  fetchLatestProjects,
  type ProjectWithDetails,
} from '@/services/projectsService';
import type { Category } from '@/types/database';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectCardSkeleton } from '@/components/projects/ProjectCardSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { useLanguage } from '@/hooks/useLanguage';

export function HomePage() {
  const { t } = useLanguage();
  const [featured, setFeatured] = useState<ProjectWithDetails[]>([]);
  const [latest, setLatest] = useState<ProjectWithDetails[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [featuredData, latestData, categoriesData] = await Promise.all([
          fetchFeaturedProjects(3),
          fetchLatestProjects(6),
          fetchCategories(),
        ]);
        if (!active) return;
        setFeatured(featuredData);
        setLatest(latestData);
        setCategories(categoriesData);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load portfolio data.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Technical 3D Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200 bg-white bg-tech-grid dark:border-zinc-800 dark:bg-[#090d0c]">
        {/* Ambient technical glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-500/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl dark:bg-teal-500/10"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="animate-fade-up mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 font-mono text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {t.hero.status}
            </div>
            <h1
              style={{ animationDelay: '80ms' }}
              className="animate-fade-up text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl lg:text-6xl"
            >
              {t.hero.titlePrefix}{' '}
              <span className="font-accent bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 bg-clip-text pr-1 text-[1.14em] text-transparent dark:from-emerald-400 dark:via-teal-300 dark:to-emerald-300">
                {t.hero.titleAccent}
              </span>
            </h1>
            <p
              style={{ animationDelay: '160ms' }}
              className="animate-fade-up mt-5 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400"
            >
              {t.hero.subtitle}
            </p>
            <div
              style={{ animationDelay: '240ms' }}
              className="animate-fade-up mt-8 flex flex-wrap gap-3"
            >
              <Link
                to="/projects"
                className="group inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-xl hover:shadow-emerald-600/30 active:scale-[0.98] dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                {t.hero.exploreCta}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-zinc-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:text-emerald-700 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-200 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300"
              >
                {t.hero.aboutCta}
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                {loading ? '—' : latest.length}+ {t.hero.publishedBuilds}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Tag className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                {loading ? '—' : categories.length} {t.hero.categoriesCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-500" />
                {t.hero.rlsSecured}
              </span>
            </div>
          </div>

          {/* 3D Floating Technical Card */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="hero-card-3d rounded-2xl border border-zinc-200 bg-zinc-950 p-5 text-zinc-100 shadow-tech-3d dark:border-emerald-500/30 dark:bg-[#0d1412]">
              <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                  <Terminal className="h-3.5 w-3.5" />
                  projecthub.config.ts
                </span>
              </div>

              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-zinc-300">
                <code>
                  <span className="text-emerald-400">export const</span> portfolio = {'{\n'}
                  {'  '}name: <span className="text-amber-300">&apos;ProjectHub&apos;</span>,{'\n'}
                  {'  '}stack: [<span className="text-teal-300">&apos;React 19&apos;</span>,{' '}
                  <span className="text-teal-300">&apos;TypeScript&apos;</span>,{' '}
                  <span className="text-teal-300">&apos;Supabase&apos;</span>],{'\n'}
                  {'  '}categories: <span className="text-amber-300">{categories.length}</span>,{'\n'}
                  {'  '}projects: <span className="text-amber-300">{latest.length}</span>,{'\n'}
                  {'  '}theme: <span className="text-teal-300">&apos;light | dark&apos;</span>,{'\n'}
                  {'  '}status: <span className="text-emerald-400">&apos;production&apos;</span>,{'\n'}
                  {'};'}
                </code>
              </pre>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 font-mono text-[11px] text-emerald-300">
                <span>postgres.rls</span>
                <span className="font-semibold text-emerald-400">ENFORCED</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200">
            Could not load portfolio data: {error}
          </div>
        </section>
      )}

      {/* Featured Projects */}
      {(loading || featured.length > 0) && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {t.home.highlightedTag}
              </p>
              <h2 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                {t.home.featuredPrefix}{' '}
                <span className="font-accent text-[1.12em] text-emerald-600 dark:text-emerald-400">
                  {t.home.featuredAccent}
                </span>
              </h2>
            </div>
            <Link
              to="/projects"
              className="group hidden items-center gap-1 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 sm:inline-flex"
            >
              {t.home.viewGallery}{' '}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? [0, 1, 2].map((i) => <ProjectCardSkeleton key={i} />)
              : featured.map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
        </section>
      )}

      {/* Categories Section */}
      {categories.length > 0 && (
        <section className="border-y border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#0d1311]">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {t.home.taxonomyTag}
              </p>
              <h2 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                {t.home.categoryPrefix}{' '}
                <span className="font-accent text-[1.12em] text-emerald-600 dark:text-emerald-400">
                  {t.home.categoryAccent}
                </span>
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {categories.map((category, index) => (
                <Link
                  key={category.id}
                  style={{ animationDelay: `${index * 60}ms` }}
                  to={`/projects?category=${encodeURIComponent(category.slug)}`}
                  className="animate-fade-up group rounded-2xl border border-zinc-200 bg-zinc-50 p-4 transition-all duration-200 hover:-translate-y-1.5 hover:border-emerald-300 hover:bg-emerald-50/70 hover:shadow-tech-3d active:scale-[0.98] dark:border-zinc-800 dark:bg-[#111917] dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/10"
                >
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-xs transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-zinc-900 dark:text-emerald-400 dark:group-hover:bg-emerald-500 dark:group-hover:text-zinc-950">
                    <Tag className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-300">
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                      {category.description}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Projects */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {t.home.recentTag}
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {t.home.latestPrefix}{' '}
              <span className="font-accent text-[1.12em] text-emerald-600 dark:text-emerald-400">
                {t.home.latestAccent}
              </span>
            </h2>
          </div>
          <Link
            to="/projects"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            {t.home.allProjects}{' '}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <ProjectCardSkeleton key={i} />
            ))}
          </div>
        ) : latest.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FolderKanban className="h-6 w-6" />}
            title="No published projects yet"
            description="Your Supabase database is connected and ready. Publish your first project from the Admin Dashboard and it will appear here automatically."
            action={
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Open Gallery
              </Link>
            }
          />
        )}
      </section>

      {/* About & Connect */}
      <section className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#0d1311]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {t.home.buildersPrefix}{' '}
              <span className="font-accent text-[1.12em] text-emerald-600 dark:text-emerald-400">
                {t.home.buildersAccent}
              </span>
            </h2>
            <p className="mt-2 leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t.home.buildersDesc}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-500/60"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-500/60"
            >
              <Globe className="h-4 w-4" />
              Learn more
            </Link>
            <a
              href="mailto:hello@example.com"
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              <Mail className="h-4 w-4" />
              Contact
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
