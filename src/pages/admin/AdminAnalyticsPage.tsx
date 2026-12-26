import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Heart, Loader2, TrendingUp, Users } from 'lucide-react';
import {
  fetchAnalyticsData,
  type AnalyticsData,
} from '@/services/notificationsService';

export function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAnalyticsData()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600 dark:text-emerald-400" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200">
        {error ?? 'No analytics data available.'}
      </div>
    );
  }

  const maxDayLikes = Math.max(1, ...data.likesLast14Days.map((d) => d.count));
  const maxProjectLikes = Math.max(1, ...data.likesByProject.map((p) => p.likes));
  const maxCategoryCount = Math.max(1, ...data.projectsByCategory.map((c) => c.count));
  const statusTotal = Math.max(1, data.totals.projects);

  const kpis = [
    { label: 'Total Projects', value: data.totals.projects, icon: FolderKanban, tone: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    { label: 'Total Likes', value: data.totals.likes, icon: Heart, tone: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600' },
    { label: 'Registered Users', value: data.totals.users, icon: Users, tone: 'bg-teal-50 text-teal-600' },
    {
      label: 'Avg Likes / Project',
      value: data.totals.projects > 0 ? (data.totals.likes / data.totals.projects).toFixed(1) : '0.0',
      icon: TrendingUp,
      tone: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Analytics</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Portfolio engagement trends, project popularity, and category distribution.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-5 shadow-sm"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{label}</p>
              <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{value}</p>
            </div>
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Likes Trend (Last 14 Days) */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Likes — Last 14 Days</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Daily new likes recorded across published projects.</p>
        </div>
        <div className="flex h-44 items-end gap-1.5 sm:gap-2">
          {data.likesLast14Days.map((day) => {
            const heightPct = day.count > 0 ? Math.max(8, (day.count / maxDayLikes) * 100) : 4;
            return (
              <div key={day.date} className="group flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 opacity-0 transition group-hover:opacity-100 tabular-nums">
                  {day.count}
                </span>
                <div className="flex h-32 w-full items-end">
                  <div
                    title={`${day.label}: ${day.count} like${day.count === 1 ? '' : 's'}`}
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-md transition ${
                      day.count > 0
                        ? 'bg-emerald-500 group-hover:bg-emerald-600'
                        : 'bg-zinc-100 dark:bg-zinc-800/80'
                    }`}
                  />
                </div>
                <span className="text-[10px] text-zinc-400">
                  {day.label.split(' ')[1]}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Projects */}
        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">Most-Liked Projects</h2>
          {data.likesByProject.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No projects yet.</p>
          ) : (
            <div className="space-y-3.5">
              {data.likesByProject.map((proj) => (
                <div key={proj.id}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                    <Link
                      to={`/admin/projects/${proj.id}/edit`}
                      className="truncate font-medium text-zinc-800 dark:text-zinc-200 hover:text-emerald-600"
                    >
                      {proj.title}
                    </Link>
                    <span className="shrink-0 text-xs font-semibold text-zinc-600 dark:text-zinc-400 tabular-nums">
                      {proj.likes}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800/80">
                    <div
                      style={{ width: `${(proj.likes / maxProjectLikes) * 100}%` }}
                      className="h-full rounded-full bg-rose-500 transition-all"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Category & Status Breakdown */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">Projects by Category</h2>
            {data.projectsByCategory.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">No projects yet.</p>
            ) : (
              <div className="space-y-3.5">
                {data.projectsByCategory.map((cat) => (
                  <div key={cat.name}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">{cat.name}</span>
                      <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 tabular-nums">
                        {cat.count}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800/80">
                      <div
                        style={{ width: `${(cat.count / maxCategoryCount) * 100}%` }}
                        className="h-full rounded-full bg-emerald-500 transition-all"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">Status Breakdown</h2>
            <div className="space-y-2.5 text-sm">
              {[
                { label: 'Published', count: data.totals.published, color: 'bg-emerald-500' },
                { label: 'Draft', count: data.totals.draft, color: 'bg-amber-400' },
                { label: 'Archived', count: data.totals.archived, color: 'bg-zinc-400' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className="w-20 text-zinc-600 dark:text-zinc-400">{item.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800/80">
                    <div
                      style={{ width: `${(item.count / statusTotal) * 100}%` }}
                      className={`h-full rounded-full ${item.color}`}
                    />
                  </div>
                  <span className="w-8 text-right text-xs font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
