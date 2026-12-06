import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { NameBadge } from '../NameBadge';
import { brightColor } from '../../palette';
import { laneProgress } from '../race/progress';
import { startRace } from '../race/run';
import { formatClock } from '../timer/duration';

export function MarbleRun({
  names,
  winner,
  running,
  seconds,
  present = false,
  onDone,
}: {
  names: string[];
  winner: number | null;
  running: boolean;
  seconds: number;
  present?: boolean;
  onDone: () => void;
}) {
  const marbles = useRef<(HTMLSpanElement | null)[]>([]);
  const onDoneRef = useRef(onDone);
  const [clock, setClock] = useState(() => formatClock(seconds * 1000));
  onDoneRef.current = onDone;

  useEffect(() => {
    if (winner == null) setClock(formatClock(seconds * 1000));
  }, [seconds, winner]);

  useEffect(() => {
    const place = (t: number) => {
      names.forEach((_, index) => {
        const el = marbles.current[index];
        const chute = el?.parentElement;
        if (!el || !chute || winner == null) return;
        const p = laneProgress(t, index, winner);
        const chuteH = chute.clientHeight;
        const marbleH = el.offsetHeight || 1;
        const cup = 22;
        const winnerTop = Math.max(0, chuteH - marbleH + 4);
        let y = p * winnerTop;
        if (index !== winner) y = Math.min(y, Math.max(0, chuteH - marbleH - cup - 10));
        const weave = Math.sin(p * Math.PI * 6 + index) * 8;
        el.style.top = `${y}px`;
        el.style.transform = `translateX(calc(-50% + ${weave}px))`;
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
  }, [running, winner, names, seconds]);

  const finished = winner != null && !running;

  return (
    <div className={cn('relative', present ? 'h-full' : 'h-[min(70vh,34rem)]')}>
      <div className={cn('flex h-full overflow-hidden rounded-2xl border-4 border-slate-900 bg-[#f6d7a7] py-3 pl-3', present ? 'pr-28' : 'pr-16')}>
        {names.map((name, index) => {
          const won = finished && winner === index;
          return (
            <div key={name} className="relative min-w-0 flex-1" style={{ zIndex: won ? 30 : index + 1 }}>
              <div className="relative h-full overflow-visible rounded-full border-4 border-slate-900 bg-sky-100">
                {Array.from({ length: 6 }, (_, peg) => (
                  <span
                    key={peg}
                    className="absolute h-3.5 w-3.5 rounded-full border-2 border-slate-900 bg-white"
                    style={{ top: `${12 + peg * 12}%`, left: peg % 2 === 0 ? '18%' : '58%' }}
                  />
                ))}
                <span ref={(node) => { marbles.current[index] = node; }} className={cn('absolute top-1 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center', won && 'z-20')}>
                  <NameBadge name={name} won={won} present={present} className={present ? 'max-w-14' : 'max-w-11'} />
                  <Marble color={brightColor(index)} present={present} />
                </span>
                <span className={cn('absolute bottom-1 left-1/2 h-5 w-12 -translate-x-1/2 rounded-b-md border-4 border-t-0 border-slate-900', won ? 'bg-amber-300' : 'bg-white')} />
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

function Marble({ color, present }: { color: string; present: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={present ? 'h-14 w-14' : 'h-11 w-11'} aria-hidden>
      <circle cx="20" cy="20" r="15" fill={color} stroke="#1c1917" strokeWidth="3" />
      <ellipse cx="14" cy="13" rx="6" ry="4" fill="#fff" opacity="0.85" />
    </svg>
  );
}
