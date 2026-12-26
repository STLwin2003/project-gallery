import { useState } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { likeProject, unlikeProject } from '@/services/likesService';
import { cn } from '@/utils/cn';

interface LikeButtonProps {
  projectId: string;
  initialLiked: boolean;
  initialCount: number;
  onRequireAuth?: () => void;
  onChange?: (liked: boolean, count: number) => void;
  className?: string;
}

export function LikeButton({
  projectId,
  initialLiked,
  initialCount,
  onRequireAuth,
  onChange,
  className,
}: LikeButtonProps) {
  const { user, isAdmin } = useAuth();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);
  const [popping, setPopping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Admins cannot like their own projects — show read-only total count.
  if (isAdmin) {
    return (
      <div
        title="Administrators cannot like their own projects"
        className={cn(
          'inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300',
          className,
        )}
      >
        <Heart className="h-4 w-4 text-rose-500" />
        <span>Likes</span>
        <span className="font-mono tabular-nums">({count})</span>
      </div>
    );
  }

  async function handleToggle() {
    if (!user) {
      onRequireAuth?.();
      return;
    }
    if (pending) return;

    setError(null);
    const prevLiked = liked;
    const prevCount = count;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    // Optimistic update + pop animation on like
    setLiked(nextLiked);
    setCount(nextCount);
    if (nextLiked) {
      setPopping(true);
      window.setTimeout(() => setPopping(false), 380);
    }
    onChange?.(nextLiked, nextCount);
    setPending(true);

    try {
      const result = nextLiked
        ? await likeProject(projectId)
        : await unlikeProject(projectId);

      setLiked(result.liked);
      setCount(result.likeCount);
      onChange?.(result.liked, result.likeCount);
    } catch (err) {
      // Roll back on failure
      setLiked(prevLiked);
      setCount(prevCount);
      onChange?.(prevLiked, prevCount);
      setError(err instanceof Error ? err.message : 'Could not update like.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="inline-flex flex-col">
      <button
        type="button"
        onClick={() => void handleToggle()}
        disabled={pending}
        aria-pressed={liked}
        className={cn(
          'inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-75',
          liked
            ? 'border-rose-300 bg-rose-600 text-white shadow-sm shadow-rose-600/30 hover:bg-rose-700'
            : 'border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:-translate-y-0.5 hover:bg-rose-100 dark:hover:bg-rose-900/50',
          className,
        )}
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Heart className={cn('h-4 w-4 transition-transform', liked && 'fill-current', popping && 'animate-heart-pop')} />
        )}
        <span>{liked ? 'Liked' : 'Like'}</span>
        <span className="font-mono tabular-nums">({count})</span>
      </button>
      {error && (
        <span className="mt-1 text-xs text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
