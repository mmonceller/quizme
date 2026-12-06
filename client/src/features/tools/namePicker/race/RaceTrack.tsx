import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { NameBadge } from '../NameBadge';
import { brightColor, horseCoat } from '../../palette';
import type { RaceKind } from '../modes';
import { formatClock } from '../timer/duration';
import { laneProgress } from './progress';
import { startRace } from './run';
import { RacerSprite } from './sprites';

/** Where the checkered line stands, as a fraction of the lane. */
const FINISH = 0.68;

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
  seconds,
  present = false,
  onDone,
}: {
  names: string[];
  winner: number | null;
  running: boolean;
  kind: RaceKind;
  seconds: number;
  present?: boolean;
  onDone: () => void;
}) {
  const lanes = useRef<(HTMLDivElement | null)[]>([]);
  const onDoneRef = useRef(onDone);
  const [clock, setClock] = useState(() => formatClock(seconds * 1000));
  onDoneRef.current = onDone;

  useEffect(() => {
    if (winner == null) setClock(formatClock(seconds * 1000));
  }, [seconds, winner]);

  useEffect(() => {
    const place = (t: number) => {
      names.forEach((_, index) => {
        const el = lanes.current[index];
        const track = el?.parentElement;
        if (!el || !track || winner == null) return;
        const p = laneProgress(t, index, winner);
        const trackW = track.clientWidth;
        const racerW = el.offsetWidth || 1;
        const finish = trackW * FINISH;
        const badge = el.querySelector('[data-race-name]');
        const nameLeft = badge instanceof HTMLElement ? badge.offsetLeft : 0;
        const nameW = badge instanceof HTMLElement ? badge.offsetWidth : racerW;
        const nameCenter = nameLeft + nameW / 2;
        const maxLeft = Math.max(0, trackW - racerW - 2);
        const winnerLeft = Math.min(maxLeft, Math.max(0, finish + nameW * 0.65 - nameCenter));
        let x = p * winnerLeft;
        if (index !== winner) x = Math.min(x, Math.max(0, finish - racerW - 8));
        el.style.transform = `translateX(${x}px)`;
        el.style.setProperty('--bob', String(Math.sin(t * Math.PI * 10 + index)));
        el.style.setProperty('--spin', String(t));
      });
    };

    if (winner == null) return;
    if (!running) {
      place(1);
      setClock(formatClock(0));
      return;
    }

    let shown = -1;
    return startRace((t, remaining) => {
      place(t);
      const next = Math.ceil(remaining / 1000);
      if (next !== shown) {
        shown = next;
        setClock(formatClock(remaining));
      }
    }, () => onDoneRef.current(), seconds);
  }, [running, winner, names, kind, seconds]);

  const finished = winner != null && !running;

  return (
    <div className={cn('relative flex flex-col overflow-hidden border-2 border-slate-900', present ? 'h-full rounded-none' : 'h-[min(70vh,34rem)] rounded-xl')}>
      <Sky bank={kind !== 'car'} />
      <div className={cn('relative flex min-h-0 flex-1 flex-col overflow-visible', POND[kind])}>
        <FinishLine />
        {names.map((name, index) => {
          const won = finished && winner === index;
          return (
            <div key={name} className={cn('relative min-h-0 flex-1 overflow-visible', won && 'bg-white/15')}>
              {kind === 'duck' && <Waves />}
              {kind === 'horse' && <div className="absolute inset-x-0 top-1/2 h-1/3 -translate-y-1/2 bg-[#c4a36a]/90" />}
              {kind === 'car' && <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/70" />}
              <div
                ref={(node) => {
                  lanes.current[index] = node;
                }}
                className="absolute inset-y-0 left-0 flex w-max items-end"
                style={{ zIndex: won ? 40 : index + 1 }}
              >
                <NameBadge name={name} won={won} present={present} className="w-[4.75rem]" />
                <div className="w-auto" style={{ height: present ? 'max(96%, 5.25rem)' : 'max(96%, 4.5rem)' }}>
                  <RacerSprite
                    kind={kind}
                    color={kind === 'horse' ? horseCoat(index) : brightColor(index)}
                    accent={brightColor(index)}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div
        className={cn(
          'pointer-events-none absolute top-2 right-2 z-50 rounded-lg border-2 border-slate-900 bg-white font-bold text-slate-900 shadow-[2px_2px_0_#1c1917] tabular-nums',
          present ? 'px-3 py-1 text-3xl' : 'px-2 py-0.5 text-base',
        )}
      >
        <span>{clock}</span>
      </div>
    </div>
  );
}

function FinishLine() {
  return (
    <div className="pointer-events-none absolute inset-y-0 z-0 w-2 -translate-x-1/2 bg-[repeating-linear-gradient(180deg,#fff_0_7px,#111_7px_14px)]" style={{ left: `${FINISH * 100}%` }} />
  );
}

function Sky({ bank }: { bank: boolean }) {
  return (
    <div className="relative h-[18%] max-h-28 min-h-14 shrink-0 overflow-hidden bg-gradient-to-b from-[#5eb6ef] to-[#d7f3ff]">
      <div className="absolute top-[18%] left-[4%] aspect-square h-[58%] rounded-full bg-[#ffe14a] shadow-[0_0_0_8px_rgba(255,225,74,0.32)]" />
      <Cloud className="absolute top-[12%] right-[22%] h-[46%] w-[18%]" />
      <Cloud className="absolute top-[34%] right-[38%] h-[34%] w-[14%]" />
      {bank && (
        <>
          <svg viewBox="0 0 400 56" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[55%] w-full" aria-hidden>
            <path d="M0 30 C70 6 130 8 190 26 C260 46 320 8 400 24 V56 H0 Z" fill="#43a047" />
            <path d="M0 40 C90 24 150 48 230 34 C310 20 350 40 400 32 V56 H0 Z" fill="#2f8a38" />
          </svg>
          <div className="absolute inset-x-0 bottom-0 h-[16%] bg-[#7a4a28]" />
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
    <svg viewBox="0 0 240 32" preserveAspectRatio="none" className="water-drift pointer-events-none absolute inset-x-0 bottom-1 h-2/5 max-h-8 w-[200%]" aria-hidden>
      <path d="M0 14 Q15 4 30 14 T60 14 T90 14 T120 14 T150 14 T180 14 T210 14 T240 14 V32 H0 Z" fill="#fff" opacity="0.16" />
      <path d="M0 12 Q15 2 30 12 T60 12 T90 12 T120 12 T150 12 T180 12 T210 12 T240 12" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M0 24 Q15 16 30 24 T60 24 T90 24 T120 24 T150 24 T180 24 T210 24 T240 24" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
