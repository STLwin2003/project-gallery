import { Languages } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

interface LanguageToggleProps {
  className?: string;
}

export function LanguageToggle({ className }: LanguageToggleProps) {
  const { language, toggleLanguage } = useLanguage();
  const isMyanmar = language === 'my';

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={isMyanmar ? 'Switch language to English' : 'Switch language to Myanmar'}
      title={isMyanmar ? 'Switch to English' : 'မြန်မာဘာသာသို့ ပြောင်းရန်'}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 font-mono text-xs font-semibold text-zinc-700 transition hover:border-emerald-300 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-500/60 dark:hover:text-emerald-400',
        className,
      )}
    >
      <Languages className="h-3.5 w-3.5" />
      <span>{isMyanmar ? 'မြန်' : 'EN'}</span>
    </button>
  );
}
