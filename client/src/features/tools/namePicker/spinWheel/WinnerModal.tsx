import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from '@/components/ui';
import { Confetti } from './Confetti';

/** Winner announcement shown after the wheel stops. */
export function WinnerModal({
  name,
  remove,
  canSpin,
  onRemoveChange,
  onSpinAgain,
  onClose,
}: {
  name: string;
  remove: boolean;
  canSpin: boolean;
  onRemoveChange: (value: boolean) => void;
  onSpinAgain: () => void;
  onClose: () => void;
}) {
  const spinRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    spinRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4">
      <Confetti />
      <button type="button" className="absolute inset-0 bg-slate-900/45" aria-label="Close" onClick={onClose} />
      <div role="dialog" aria-modal aria-labelledby="wheel-winner-title" className="relative m-0 w-full max-w-md rounded-t-2xl border border-slate-200 bg-white px-6 py-6 shadow-xl sm:rounded-2xl sm:px-8 sm:py-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>
        <p id="wheel-winner-title" className="text-center text-sm font-medium tracking-wide text-slate-500 uppercase">
          Winner
        </p>
        <p className="mt-2 text-center font-serif text-5xl leading-tight text-slate-900 sm:text-6xl">{name}</p>
        <div className="mt-8">
          <label className="mb-3 flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              className="h-4 w-4 accent-brand-700"
              checked={remove}
              onChange={(event) => onRemoveChange(event.target.checked)}
            />
            Remove this name for the next spin
          </label>
          <Button ref={spinRef} className="w-full" disabled={!canSpin} onClick={onSpinAgain}>
            Spin again
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
