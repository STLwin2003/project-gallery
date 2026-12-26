import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  FileEdit,
  FolderKanban,
  Globe,
  Heart,
  Loader2,
  Plus,
  Users,
} from 'lucide-react';
import {
  fetchAdminDashboardStats,
  type AdminDashboardStats,
} from '@/services/adminService';
import { formatDate } from '@/utils/formatDate';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminDashboardStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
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

  const cards = [
    {
      label: 'Total Projects',
      value: stats?.totalProjects ?? 0,
      icon: FolderKanban,
      tone: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Published',
      value: stats?.publishedProjects ?? 0,
      icon: Globe,
      tone: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Drafts',
      value: stats?.draftProjects ?? 0,
      icon: FileEdit,
      tone: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600',
    },
    {
      label: 'Registered Users',
      value: stats?.totalUsers ?? 0,
      icon: Users,
      tone: 'bg-teal-50 text-teal-600',
    },
    {
      label: 'Total Likes',
      value: stats?.totalLikes ?? 0,
      icon: Heart,
      tone: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600',
    },
    {
      label: 'Unread Notifications',
      value: stats?.unreadNotifications ?? 0,
      icon: Bell,
      tone: 'bg-violet-50 text-violet-600',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Monitor your portfolio content, user activity, and notifications.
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

      {error && (
        <div
          className="rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-5 shadow-sm"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{label}</p>
              <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{value}</p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Liked Projects */}
        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Most-Liked Projects</h2>
            <Link
              to="/admin/projects"
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700"
            >
              Manage all
            </Link>
          </div>
          {stats && stats.topProjects.length > 0 ? (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {stats.topProjects.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <Link
                    to={`/admin/projects/${item.id}/edit`}
                    className="truncate font-medium text-zinc-800 dark:text-zinc-200 hover:text-emerald-600"
                  >
                    {item.title}
                  </Link>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/40 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-300 tabular-nums">
                    <Heart className="h-3 w-3 fill-current" />
                    {item.like_count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No projects created yet.</p>
          )}
        </section>

        {/* Recent Notifications */}
        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Recent Notifications</h2>
            <Link
              to="/admin/notifications"
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700"
            >
              View all
            </Link>
          </div>
          {stats && stats.recentNotifications.length > 0 ? (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {stats.recentNotifications.map((notif) => (
                <li key={notif.id} className="py-3 text-sm">
                  <div className="flex items-start gap-2">
                    {!notif.is_read && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                    )}
                    <div>
                      <p className="text-zinc-800 dark:text-zinc-200">{notif.message}</p>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {formatDate(notif.created_at)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No notifications yet. You&apos;ll be notified here whenever someone likes a project.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
