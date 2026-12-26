import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  Loader2,
  Trash2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import {
  deleteNotification,
  fetchNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type NotificationWithProject,
} from '@/services/notificationsService';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate } from '@/utils/formatDate';

export function AdminNotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationWithProject[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    setError(null);
    try {
      const data = await fetchNotifications(user.id);
      setNotifications(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadNotifications();

    if (!supabase || !user) return;

    const channel = supabase
      .channel(`admin-notifications-page-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${user.id}`,
        },
        () => {
          void loadNotifications();
        },
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [loadNotifications, user]);

  async function handleMarkRead(id: string) {
    setBusyId(id);
    setError(null);
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not mark notification as read.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkAllRead() {
    if (!user) return;
    setMarkingAll(true);
    setError(null);
    try {
      await markAllNotificationsAsRead(user.id);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not mark all notifications as read.');
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setError(null);
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete notification.');
    } finally {
      setBusyId(null);
    }
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const visible = filter === 'unread' ? notifications.filter((n) => !n.is_read) : notifications;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Notifications</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Persistent alerts generated whenever a registered user likes one of your projects.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            disabled={markingAll}
            onClick={() => void handleMarkAllRead()}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-4 py-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 shadow-xs transition hover:bg-zinc-50 dark:hover:bg-zinc-800/70 disabled:opacity-60"
          >
            {markingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            )}
            Mark all as read ({unreadCount})
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
            filter === 'all'
              ? 'bg-emerald-600 text-white'
              : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/70'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
            filter === 'unread'
              ? 'bg-emerald-600 text-white'
              : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/70'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {error && (
        <div
          className="rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
          role="alert"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] py-16">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-600 dark:text-emerald-400" />
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title={filter === 'unread' ? 'All caught up!' : 'No notifications yet'}
          description={
            filter === 'unread'
              ? 'You have no unread notifications right now.'
              : 'When registered users like your published projects, notifications will appear here in real time.'
          }
        />
      ) : (
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800 overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] shadow-sm">
          {visible.map((notif) => (
            <li
              key={notif.id}
              className={`flex flex-col gap-3 p-5 transition sm:flex-row sm:items-center sm:justify-between ${
                notif.is_read ? 'bg-white dark:bg-[#101715]' : 'bg-emerald-50/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    notif.is_read ? 'bg-zinc-200' : 'bg-emerald-600'
                  }`}
                />
                <div>
                  <p
                    className={`text-sm ${
                      notif.is_read ? 'text-zinc-700 dark:text-zinc-300' : 'font-semibold text-zinc-900 dark:text-zinc-100'
                    }`}
                  >
                    {notif.message}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{formatDate(notif.created_at)}</span>
                    {notif.project && (
                      <Link
                        to={`/projects/${notif.project.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700"
                      >
                        View project <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 pl-5 sm:pl-0">
                {!notif.is_read && (
                  <button
                    type="button"
                    disabled={busyId === notif.id}
                    onClick={() => void handleMarkRead(notif.id)}
                    title="Mark as read"
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Read
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === notif.id}
                  onClick={() => void handleDelete(notif.id)}
                  title="Delete notification"
                  className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
