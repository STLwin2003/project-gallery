import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, FolderCode, Heart, Star } from 'lucide-react';
import type { ProjectWithDetails } from '@/services/projectsService';
import { TiltCard } from '@/components/common/TiltCard';
import { formatDate } from '@/utils/formatDate';

interface ProjectCardProps {
  project: ProjectWithDetails;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const [imgError, setImgError] = useState(false);
  const displayDate = formatDate(project.published_at ?? project.created_at);
  const visibleTags = project.technologies.slice(0, 3);
  const extraTagCount = Math.max(0, project.technologies.length - visibleTags.length);

  return (
    <TiltCard>
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-emerald-300 hover:shadow-tech-3d dark:border-zinc-800 dark:bg-[#101715] dark:hover:border-emerald-500/50">
        <Link
          to={`/projects/${project.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900"
        >
          {project.cover_image && !imgError ? (
            <img
              src={project.cover_image}
              alt={project.title}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-100 via-emerald-50/70 to-teal-50 text-zinc-400 dark:from-zinc-900 dark:via-emerald-950/40 dark:to-teal-950/30">
              <FolderCode className="h-10 w-10 text-emerald-500/70 dark:text-emerald-400/70" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                // project.preview
              </span>
            </div>
          )}

          {project.is_featured && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-0.5 text-xs font-semibold text-amber-950 shadow-sm backdrop-blur-sm">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs">
            {project.category ? (
              <Link
                to={`/projects?category=${encodeURIComponent(project.category.slug)}`}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
              >
                {project.category.name}
              </Link>
            ) : (
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                Project
              </span>
            )}

            <span className="inline-flex items-center gap-1 font-mono font-medium text-zinc-500 dark:text-zinc-400">
              <Heart className="h-3.5 w-3.5 text-rose-500" />
              {project.like_count}
            </span>
          </div>

          <h3 className="text-lg font-semibold leading-snug text-zinc-900 transition group-hover:text-emerald-600 dark:text-zinc-100 dark:group-hover:text-emerald-400">
            <Link to={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>

          <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {project.short_description}
          </p>

          {visibleTags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {visibleTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-700 dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-300"
                >
                  {tag}
                </span>
              ))}
              {extraTagCount > 0 && (
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                  +{extraTagCount}
                </span>
              )}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Calendar className="h-3.5 w-3.5" />
              {displayDate}
            </span>
            <Link
              to={`/projects/${project.slug}`}
              className="font-semibold text-emerald-600 transition hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              Inspect →
            </Link>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
