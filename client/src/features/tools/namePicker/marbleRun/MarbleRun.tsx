import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { brightColor } from '../../palette';
import { laneProgress } from '../race/progress';

export function MarbleRun({
  names,
  winner,
  running,
  present = false,
  onDone,
}: {
  names: string[];
  winner: number | null;
  running: boolean;
  present?: boolean;
  onDone: () => void;
}) {
  const marbles = useRef<(HTMLSpanElement | null)[]>([]);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const place = (t: number) => {
      names.forEach((_, index) => {
        const el = marbles.current[index];
        if (!el || winner == null) return;
        const p = laneProgress(t, index, winner);
        const weave = Math.sin(p * Math.PI * 6 + index) * 8;
        el.style.top = `calc(${p} * (100% - 1.75rem))`;
        el.style.transform = `translateX(calc(-50% + ${weave}px))`;
      });
    };

    if (winner == null) return;
    if (!running) {
      place(1);
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 450 : 5600;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      place(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else onDoneRef.current();
    };
    place(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, winner, names]);

  const finished = winner != null && !running;

  return (
    <div className={cn('overflow-x-auto', present && 'h-full')}>
      <div className={cn('mx-auto flex w-max min-w-full justify-center gap-3 rounded-2xl border-4 border-slate-900 bg-[#f6d7a7] px-3 py-4', present && 'h-full')}>
        {names.map((name, index) => {
          const won = finished && winner === index;
          const color = brightColor(index);
          return (
            <div key={name} className={cn('flex w-24 shrink-0 flex-col', present && 'h-full')}>
              <div
                title={name}
                className={cn(
                  'mb-2 truncate rounded-md border-2 border-slate-900 bg-white px-1.5 py-1 text-center font-bold text-slate-900',
                  won && 'bg-amber-200',
                  present ? 'text-sm' : 'text-[11px]',
                )}
              >
                {name}
              </div>
              <div className={cn('relative rounded-full border-4 border-slate-900 bg-sky-100', present ? 'min-h-0 flex-1' : 'h-72')}>
                {Array.from({ length: 6 }, (_, peg) => (
                  <span
                    key={peg}
                    className="absolute h-3.5 w-3.5 rounded-full border-2 border-slate-900 bg-white"
                    style={{ top: `${14 + peg * 12}%`, left: peg % 2 === 0 ? '14%' : '52%' }}
                  />
                ))}
                <span ref={(node) => { marbles.current[index] = node; }} className="absolute top-1 left-1/2">
                  <Marble color={color} big={present} />
                </span>
                <span className={cn('absolute bottom-1.5 left-1/2 h-4 w-10 -translate-x-1/2 rounded-b-full border-4 border-t-0 border-slate-900', won ? 'bg-amber-300' : 'bg-white')} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Marble({ color, big }: { color: string; big: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={big ? 'h-10 w-10' : 'h-7 w-7'} aria-hidden>
      <circle cx="20" cy="20" r="15" fill={color} stroke="#1c1917" strokeWidth="3" />
      <ellipse cx="14" cy="13" rx="6" ry="4" fill="#fff" opacity="0.85" />
    </svg>
  );
}
