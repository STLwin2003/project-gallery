import { Link } from 'react-router-dom';
import { FolderGit2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';

export function Footer() {
  const { isAdmin } = useAuth();
  const { t } = useLanguage();

  return (
    <footer className="border-t border-zinc-200 bg-white transition-colors dark:border-zinc-800 dark:bg-[#0b100e]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-500 dark:text-zinc-400 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-display font-semibold text-zinc-800 dark:text-zinc-200">
          <FolderGit2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>ProjectHub</span>
        </div>
        <div className="flex items-center gap-5">
          <Link to="/projects" className="hover:text-emerald-600 dark:hover:text-emerald-400">
            {t.footer.projects}
          </Link>
          <Link to="/about" className="hover:text-emerald-600 dark:hover:text-emerald-400">
            {t.footer.about}
          </Link>
          {isAdmin && (
            <Link to="/admin" className="hover:text-emerald-600 dark:hover:text-emerald-400">
              {t.footer.admin}
            </Link>
          )}
        </div>
        <p className="font-mono text-xs">
          © {new Date().getFullYear()} ProjectHub // React + Supabase
        </p>
      </div>
    </footer>
  );
}
