import { Database, ExternalLink } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';

interface SupabaseStatusBannerProps {
  compact?: boolean;
}

export function SupabaseStatusBanner({ compact = false }: SupabaseStatusBannerProps) {
  if (isSupabaseConfigured) {
    return (
      <div
        className={`flex items-center gap-2.5 rounded-lg border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 ${
          compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'
        }`}
        role="status"
      >
        <Database className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>
          <strong>Supabase connected:</strong> Client environment variables are detected.
        </span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 text-amber-900 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'
      }`}
      role="status"
    >
      <div className="flex items-start gap-2.5">
        <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div className="space-y-1">
          <p className="font-medium">Supabase not connected yet (Phase 1 offline mode)</p>
          {!compact && (
            <p className="text-amber-800 dark:text-amber-300">
              When you create a free Supabase project, add{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 text-xs font-mono">
                VITE_SUPABASE_URL
              </code>{' '}
              and{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 text-xs font-mono">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              to <code className="rounded bg-amber-100 px-1 py-0.5 text-xs font-mono">.env</code>{' '}
              (see <code className="rounded bg-amber-100 px-1 py-0.5 text-xs font-mono">.env.example</code>
              ).{' '}
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium underline hover:text-amber-950"
              >
                Open Supabase <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
