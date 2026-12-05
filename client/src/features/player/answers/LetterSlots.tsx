import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { assembleFromSlots, isFillableChar, letterBlankPattern, splitIntoSlots } from '@shared/blanks';
import type { Theme } from '@shared/types';
import { cn } from '@/lib/utils';
import { CORRECT, WRONG } from './types';

export function patternForBlank(displayAnswer: string, solutionAnswer?: string): string {
  const source = solutionAnswer || displayAnswer || '';
  return letterBlankPattern(source) || '_';
}

export function LetterSlotPreview({ pattern, className }: { pattern: string; className?: string }) {
  return (
    <span className={cn('mx-1 inline-flex items-end gap-0.5 align-middle', className)}>
      {Array.from(pattern || '_').map((ch, i) =>
        ch === '_' ? (
          <span key={i} className="inline-block h-7 w-5 rounded-md border border-dashed border-brand-400 bg-white" />
        ) : ch === ' ' ? (
          <span key={i} className="inline-block w-2.5" />
        ) : (
          <span key={i} className="px-0.5 pb-0.5 text-sm font-medium text-slate-500">
            {ch}
          </span>
        ),
      )}
    </span>
  );
}

export function LetterSlots({
  pattern,
  value,
  onChange,
  theme,
  disabled,
  status,
  interactive,
  reveal,
  revealedSlots,
  onSlotClick,
  css,
}: {
  pattern: string;
  value: string;
  onChange: (v: string) => void;
  theme: Theme;
  disabled?: boolean;
  status?: 'correct' | 'wrong' | null;
  interactive: boolean;
  reveal?: string;
  /** When set, each letter box is shown only if the matching flag is true. */
  revealedSlots?: boolean[];
  onSlotClick?: (slotIndex: number) => void;
  css?: CSSProperties;
}) {
  const letters = splitIntoSlots(pattern, interactive ? value : reveal || value);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from(pattern || '_');
  let slotIndex = -1;
  const border = status === 'correct' ? CORRECT : status === 'wrong' ? WRONG : theme.accent;

  const apply = (from: number, incoming: string[], advance: boolean) => {
    const next = [...letters];
    if (incoming.length === 0) {
      next[from] = '';
    } else {
      for (let j = 0; j < incoming.length && from + j < next.length; j++) next[from + j] = incoming[j];
    }
    onChange(assembleFromSlots(pattern, next));
    if (!advance) return;
    const focusAt = Math.min(from + Math.max(incoming.length, 1), next.length - 1);
    requestAnimationFrame(() => refs.current[focusAt]?.focus());
  };

  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowLeft' || (e.key === 'Backspace' && !letters[i])) {
      e.preventDefault();
      if (e.key === 'Backspace' && i > 0) {
        const next = [...letters];
        next[i - 1] = '';
        onChange(assembleFromSlots(pattern, next));
      }
      refs.current[i - 1]?.focus();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      refs.current[i + 1]?.focus();
    }
  };

  return (
    <span className="mx-0.5 inline-flex items-end gap-0.5 align-middle" style={css}>
      {chars.map((ch, i) => {
        if (ch === ' ') return <span key={i} className="inline-block w-[0.45em]" />;
        if (ch !== '_') {
          return (
            <span key={i} className="px-px pb-[0.15em] font-semibold opacity-80">
              {ch}
            </span>
          );
        }
        slotIndex += 1;
        const si = slotIndex;
        const letter = letters[si] ?? '';
        if (!interactive) {
          const visible = revealedSlots ? !!revealedSlots[si] : Boolean(reveal);
          const box = (
            <span
              className="inline-flex h-[1.45em] w-[1.15em] items-center justify-center border-0 border-b-[3px] font-bold leading-none select-none"
              style={{ borderColor: visible ? CORRECT : theme.accent, color: visible ? CORRECT : 'transparent' }}
            >
              {letter || ' '}
            </span>
          );
          if (!onSlotClick) return <span key={i}>{box}</span>;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onSlotClick(si)}
              aria-label={visible ? `Hide letter ${letter}` : `Reveal letter ${si + 1}`}
              title={visible ? 'Click to hide' : 'Click to reveal this letter'}
              className="cursor-pointer rounded-sm border-0 bg-transparent p-0 hover:bg-black/10"
            >
              {box}
            </button>
          );
        }
        return (
          <input
            key={i}
            ref={(el) => {
              refs.current[si] = el;
            }}
            value={letter}
            maxLength={1}
            disabled={disabled}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={`Letter ${si + 1} of ${letters.length}`}
            onChange={(e) => {
              const incoming = Array.from(e.target.value).filter(isFillableChar);
              apply(si, incoming.length ? [incoming[incoming.length - 1]] : [''], incoming.length > 0);
            }}
            onPaste={(e) => {
              e.preventDefault();
              apply(si, Array.from(e.clipboardData.getData('text')).filter(isFillableChar), true);
            }}
            onKeyDown={(e) => onKey(si, e)}
            onFocus={(e) => e.currentTarget.select()}
            className="h-[1.45em] w-[1.2em] rounded-sm border-0 border-b-[3px] bg-transparent p-0 text-center font-bold leading-none outline-none disabled:opacity-100"
            style={{ borderColor: border, color: 'inherit', caretColor: theme.accent }}
          />
        );
      })}
    </span>
  );
}
