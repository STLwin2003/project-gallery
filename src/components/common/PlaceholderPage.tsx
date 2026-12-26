import { Link } from 'react-router-dom';
import { ArrowLeft, Construction } from 'lucide-react';
import { SupabaseStatusBanner } from './SupabaseStatusBanner';

interface PlaceholderPageProps {
  title: string;
  description: string;
  phase: string;
  backTo?: string;
  backLabel?: string;
  showSupabaseBanner?: boolean;
}

export function PlaceholderPage({
  title,
  description,
  phase,
  backTo = '/',
  backLabel = 'Back to Home',
  showSupabaseBanner = false,
}: PlaceholderPageProps) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101715] p-8 shadow-sm">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <Construction className="h-3.5 w-3.5" />
          Scheduled for {phase}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">{title}</h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400 leading-relaxed">{description}</p>

        {showSupabaseBanner && (
          <div className="mt-6">
            <SupabaseStatusBanner />
          </div>
        )}

        <div className="mt-8">
          <Link
            to={backTo}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101715] px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 transition hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
          >
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
