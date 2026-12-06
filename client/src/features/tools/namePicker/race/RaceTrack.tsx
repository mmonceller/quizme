import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { brightColor, horseCoat } from '../../palette';
import type { RaceKind } from '../modes';
import { laneProgress } from './progress';
import { RacerSprite } from './sprites';

const POND = {
  duck: 'bg-gradient-to-b from-[#49a6e4] to-[#1d74c4]',
  horse: 'bg-[#5eae63]',
  car: 'bg-[#5c6570]',
} as const;

export function RaceTrack({
  names,
  winner,
  running,
  kind,
  present = false,
  onDone,
}: {
  names: string[];
  winner: number | null;
  running: boolean;
  kind: RaceKind;
  present?: boolean;
  onDone: () => void;
}) {
  const lanes = useRef<(HTMLDivElement | null)[]>([]);
  const onDoneRef = useRef(onDone);
  const presentRef = useRef(present);
  onDoneRef.current = onDone;
  presentRef.current = present;

  useEffect(() => {
    const place = (t: number) => {
      const gap = presentRef.current ? '12rem' : '8rem';
      names.forEach((_, index) => {
        const el = lanes.current[index];
        if (!el || winner == null) return;
        const p = laneProgress(t, index, winner);
        el.style.left = `calc(${p} * (100% - ${gap}))`;
        el.style.setProperty('--bob', String(Math.sin(t * Math.PI * 10 + index)));
        el.style.setProperty('--spin', String(t));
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
  }, [running, winner, names, kind]);

  const finished = winner != null && !running;

  return (
    <div className={cn('flex flex-col overflow-hidden border-2 border-slate-900', present ? 'h-full rounded-none' : 'rounded-xl')}>
      <Sky bank={kind !== 'car'} tall={present} />
      <div className={cn('relative flex min-h-0 flex-col overflow-hidden', POND[kind], present && 'flex-1')}>
        {names.map((name, index) => (
          <div
            key={name}
            className={cn(
              'flex items-stretch border-b border-black/10',
              present ? 'min-h-0 flex-1' : 'h-20',
              finished && winner === index && 'bg-white/20',
            )}
          >
            <div className="z-10 flex w-24 shrink-0 items-center px-2 sm:w-36">
              <span
                title={name}
                className={cn(
                  'w-full truncate rounded-md border-2 border-slate-900 bg-white px-2 py-1 text-center font-bold text-slate-900 shadow-[2px_2px_0_#1c1917]',
                  present ? 'text-sm' : 'text-xs',
                )}
              >
                {name}
              </span>
            </div>
            <div className="relative min-w-0 flex-1">
              {kind === 'duck' && <Waves />}
              {kind === 'horse' && <div className="absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 bg-[#c4a36a]/90" />}
              {kind === 'car' && <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/70" />}
              <div className="absolute inset-y-1 right-1 w-2.5 rounded-sm bg-[repeating-linear-gradient(180deg,#fff_0_5px,#111_5px_10px)]" />
              <div ref={(node) => { lanes.current[index] = node; }} className={cn('absolute top-1/2 left-0 z-10 -translate-y-1/2', present && 'h-[76%] max-h-28')}>
                <RacerSprite
                  kind={kind}
                  color={kind === 'horse' ? horseCoat(index) : brightColor(index)}
                  accent={brightColor(index)}
                  big={present}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Sky({ bank, tall }: { bank: boolean; tall: boolean }) {
  return (
    <div className={cn('relative shrink-0 overflow-hidden bg-gradient-to-b from-[#5eb6ef] to-[#d7f3ff]', tall ? 'h-28' : 'h-24')}>
      <div className={cn('absolute left-5 rounded-full bg-[#ffe14a] shadow-[0_0_0_12px_rgba(255,225,74,0.32)]', tall ? 'top-4 h-16 w-16' : 'top-2 h-11 w-11')} />
      <Cloud className={cn('absolute right-10', tall ? 'top-4 h-12 w-24' : 'top-2 h-8 w-16')} />
      <Cloud className={cn('absolute right-36', tall ? 'top-10 h-9 w-20' : 'top-6 h-6 w-12')} />
      {bank && (
        <>
          <svg viewBox="0 0 400 56" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-14 w-full" aria-hidden>
            <path d="M0 30 C70 6 130 8 190 26 C260 46 320 8 400 24 V56 H0 Z" fill="#43a047" />
            <path d="M0 40 C90 24 150 48 230 34 C310 20 350 40 400 32 V56 H0 Z" fill="#2f8a38" />
          </svg>
          <div className="absolute inset-x-0 bottom-0 h-3.5 bg-[#7a4a28]" />
        </>
      )}
    </div>
  );
}

function Cloud({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 40" className={className} aria-hidden>
      <circle cx="24" cy="24" r="13" fill="#fff" />
      <circle cx="44" cy="16" r="16" fill="#fff" />
      <circle cx="66" cy="24" r="12" fill="#fff" />
    </svg>
  );
}

function Waves() {
  return (
    <svg viewBox="0 0 240 32" preserveAspectRatio="none" className="water-drift pointer-events-none absolute inset-x-0 bottom-1 h-8 w-[200%]" aria-hidden>
      <path d="M0 14 Q15 4 30 14 T60 14 T90 14 T120 14 T150 14 T180 14 T210 14 T240 14 V32 H0 Z" fill="#fff" opacity="0.16" />
      <path d="M0 12 Q15 2 30 12 T60 12 T90 12 T120 12 T150 12 T180 12 T210 12 T240 12" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M0 24 Q15 16 30 24 T60 24 T90 24 T120 24 T150 24 T180 24 T210 24 T240 24" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
