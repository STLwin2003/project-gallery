import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  FolderGit2,
  FolderKanban,
  LayoutDashboard,
  Tags,
  Users,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { fetchUnreadNotificationCount } from '@/services/notificationsService';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban, end: false },
  { to: '/admin/categories', label: 'Categories', icon: Tags, end: false },
  { to: '/admin/users', label: 'Users', icon: Users, end: false },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell, end: false },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3, end: false },
];

export function AdminLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const refreshCount = () => {
      void fetchUnreadNotificationCount(user.id).then((count) => {
        if (active) setUnreadCount(count);
      });
    };

    refreshCount();

    if (!supabase) return () => { active = false; };

    const channel = supabase
      .channel(`admin-notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${user.id}`,
        },
        () => refreshCount(),
      )
      .subscribe();

    return () => {
      active = false;
      void supabase?.removeChannel(channel);
    };
  }, [user]);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-100 transition-colors dark:bg-[#090d0c] md:flex-row">
      <aside className="w-full border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#0d1311] md:w-64 md:border-b-0 md:border-r">
        <div className="flex h-16 items-center gap-2 border-b border-zinc-200 px-5 dark:border-zinc-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
            <FolderGit2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">ProjectHub</p>
            <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
              // admin.console
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap gap-1 p-3 md:flex-col" aria-label="Admin navigation">
          {adminLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition',
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100',
                )
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </span>
              {to === '/admin/notifications' && unreadCount > 0 && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
          <ThemeToggle showLabel className="w-full justify-start" />
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Site
          </Link>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div key={pathname} className="animate-page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
