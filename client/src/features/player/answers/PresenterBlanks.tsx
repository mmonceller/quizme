import { useEffect, useState, type CSSProperties } from 'react';
import { slotCount } from '@shared/blanks';
import type { Theme } from '@shared/types';
import { LetterSlots } from './LetterSlots';
import { CORRECT, SOLUTION_STYLE } from './types';

/** Presentation-mode blank: click to show or hide the whole answer. */
export function PresenterWordBlank({
  answer,
  theme,
  forceRevealed,
  css,
}: {
  answer: string;
  theme: Theme;
  forceRevealed?: boolean;
  css?: CSSProperties;
}) {
  const [open, setOpen] = useState(false);
  const shown = forceRevealed || open;
  const label = answer || '____';

  return (
    <button
      type="button"
      onClick={() => !forceRevealed && setOpen((v) => !v)}
      aria-label={shown ? `Hide answer: ${label}` : 'Reveal answer'}
      title={shown ? 'Click to hide' : 'Click to reveal'}
      className="mx-1 inline-block min-w-[5ch] cursor-pointer rounded-t-lg border-b-[3px] px-2 text-center align-middle font-bold leading-normal select-none hover:opacity-90"
      style={{
        minWidth: `${Math.max(Array.from(label).length, 4)}ch`,
        borderColor: shown ? CORRECT : theme.accent,
        ...(shown ? SOLUTION_STYLE : { color: 'transparent', background: 'transparent' }),
        ...css,
      }}
    >
      {label}
    </button>
  );
}

/** Per-letter blanks: click a box to reveal one letter, or click below to reveal the word. */
export function PresenterLetterBlank({
  pattern,
  answer,
  theme,
  forceRevealed,
  css,
}: {
  pattern: string;
  answer: string;
  theme: Theme;
  forceRevealed?: boolean;
  css?: CSSProperties;
}) {
  const n = slotCount(pattern);
  const [slots, setSlots] = useState<boolean[]>(() => Array.from({ length: n }, () => false));

  useEffect(() => {
    setSlots(Array.from({ length: n }, () => false));
  }, [n, pattern, answer]);

  const revealedSlots = forceRevealed ? Array.from({ length: n }, () => true) : slots;
  const allShown = forceRevealed || (slots.length === n && slots.every(Boolean));

  const toggleLetter = (i: number) => {
    if (forceRevealed) return;
    setSlots((prev) => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });
  };

  const toggleWord = () => {
    if (forceRevealed) return;
    setSlots((prev) => {
      const allOn = prev.length === n && prev.every(Boolean);
      return Array.from({ length: n }, () => !allOn);
    });
  };

  return (
    <span className="mx-1 inline-flex flex-col items-center align-middle leading-normal">
      <LetterSlots
        pattern={pattern}
        value=""
        onChange={() => {}}
        theme={theme}
        interactive={false}
        reveal={answer}
        revealedSlots={revealedSlots}
        onSlotClick={forceRevealed ? undefined : toggleLetter}
        css={css}
      />
      <button
        type="button"
        onClick={toggleWord}
        aria-label={allShown ? 'Hide whole word' : 'Reveal whole word'}
        title={allShown ? 'Click below to hide the word' : 'Click below to reveal the whole word'}
        className="mt-0.5 h-3 w-full min-w-[4ch] cursor-pointer rounded-sm border-0 bg-transparent p-0 hover:bg-black/10"
      />
    </span>
  );
}
