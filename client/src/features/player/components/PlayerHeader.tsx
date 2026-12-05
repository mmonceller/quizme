import type { ButtonHTMLAttributes } from 'react';
import { Maximize, Minimize, X } from 'lucide-react';
import type { Theme } from '@shared/types';
import { cn } from '@/lib/utils';

interface PlayerHeaderProps {
  title: string;
  theme: Theme;
  progress: number;
  index: number;
  total: number;
  showQuizTitle: boolean;
  showProgress: boolean;
  presenter: boolean;
  fullscreen: boolean;
  onExit?: () => void;
  onToggleFullscreen: () => void;
}

/** Top chrome for play/present. When title and progress are off, it overlays so the card can sit higher. */
export function PlayerHeader({
  title,
  theme,
  progress,
  index,
  total,
  showQuizTitle,
  showProgress,
  presenter,
  fullscreen,
  onExit,
  onToggleFullscreen,
}: PlayerHeaderProps) {
  const inFlow = showQuizTitle || showProgress;

  return (
    <header
      className={cn(
        'z-20 flex items-center gap-3 px-3 sm:px-6',
        inFlow ? 'sticky top-0 py-3' : 'pointer-events-none absolute inset-x-0 top-0 py-3',
      )}
    >
      {onExit && (
        <HeaderIconButton theme={theme} onClick={onExit} aria-label="Exit">
          <X className="h-5 w-5" />
        </HeaderIconButton>
      )}
      {inFlow ? (
        <div className="min-w-0 flex-1">
          {showQuizTitle && <div className="truncate text-sm font-semibold opacity-80">{title}</div>}
          {showProgress && (
            <div className={cn('h-1.5 overflow-hidden rounded-full', showQuizTitle && 'mt-1.5')} style={{ background: `${theme.accent}33` }}>
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: theme.accent }} />
            </div>
          )}
        </div>
      ) : (
        <div className="min-w-0 flex-1" />
      )}
      {showProgress && (
        <span className="rounded-full px-3 py-1.5 text-sm font-semibold tabular-nums" style={{ background: theme.cardBg }}>
          {index + 1} / {total}
        </span>
      )}
      {presenter && (
        <HeaderIconButton theme={theme} onClick={onToggleFullscreen} aria-label="Toggle fullscreen" className="hidden sm:flex">
          {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
        </HeaderIconButton>
      )}
    </header>
  );
}

function HeaderIconButton({
  theme,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { theme: Theme }) {
  return (
    <button
      type="button"
      className={cn(
        'pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-85 disabled:opacity-40',
        className,
      )}
      style={{ background: theme.cardBg, color: theme.textColor }}
      {...rest}
    />
  );
}
