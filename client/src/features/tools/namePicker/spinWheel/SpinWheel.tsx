import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { raceDuration } from '../timer/duration';
import { pointerAngle, sliceLabel, slicePath } from './geometry';
import { wheelColor, wheelInk, type WheelThemeId } from './themes';

export function SpinWheel({
  names,
  winner,
  runId,
  animate,
  seconds,
  theme,
  present = false,
  onSpin,
  onDone,
}: {
  names: string[];
  winner: number | null;
  runId: number;
  animate: boolean;
  seconds: number;
  theme: WheelThemeId;
  present?: boolean;
  onSpin: () => void;
  onDone: () => void;
}) {
  const count = names.length;
  const rotationRef = useRef(0);
  const [rotation, setRotation] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (runId === 0) {
      rotationRef.current = 0;
      setDuration(0);
      setRotation(0);
      return;
    }
    if (!animate || winner == null || count === 0) return;
    const spinSeconds = raceDuration(seconds) / 1000;
    const slice = 360 / count;
    const jitter = (Math.random() - 0.5) * slice * 0.62;
    const desired = pointerAngle(winner, count, jitter);
    const current = ((rotationRef.current % 360) + 360) % 360;
    let delta = desired - current;
    if (delta < 24) delta += 360;
    const next = rotationRef.current + 360 * 5 + delta;
    rotationRef.current = next;

    let inner = 0;
    const outer = requestAnimationFrame(() => {
      setDuration(spinSeconds);
      inner = requestAnimationFrame(() => setRotation(next));
    });
    const timer = window.setTimeout(onDone, spinSeconds * 1000 + 250);
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      window.clearTimeout(timer);
    };
  }, [animate, runId, winner, count, onDone, seconds]);

  return (
    <div className={cn('relative mx-auto aspect-square', present ? 'h-full max-h-full w-auto max-w-full' : 'w-full max-w-[440px]')}>
      <div
        className="absolute inset-0"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: duration ? `transform ${duration}s cubic-bezier(0.13, 0.72, 0.12, 1)` : undefined,
        }}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-md" aria-hidden>
          {count === 1 ? (
            <circle cx="50" cy="50" r="46" fill={wheelColor(theme, 0)} />
          ) : (
            names.map((_, index) => <path key={index} d={slicePath(index, count)} fill={wheelColor(theme, index)} stroke="#fff" strokeWidth="0.45" />)
          )}
          <circle cx="50" cy="50" r="46" fill="none" stroke="#0f172a" strokeWidth="0.8" />
        </svg>
        {names.map((name, index) => {
          const label = sliceLabel(index, count);
          const ink = wheelInk(wheelColor(theme, index));
          return (
            <span
              key={name}
              title={name}
              className="absolute overflow-hidden text-center font-semibold text-ellipsis whitespace-nowrap"
              style={{
                left: `${label.x}%`,
                top: `${label.y}%`,
                width: `${label.width}%`,
                color: ink,
                transform: `translate(-50%, -50%) rotate(${label.rotate}deg)`,
                fontSize: (label.width > 24 ? 14 : label.width > 14 ? 12 : 10) * (present ? 1.7 : 1),
                textShadow: ink === '#ffffff' ? '0 1px 2px rgba(15, 23, 42, 0.45)' : '0 1px 0 rgba(255, 255, 255, 0.35)',
              }}
            >
              {name}
            </span>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onSpin}
        disabled={animate || count === 0}
        className="absolute top-1/2 left-1/2 z-20 flex h-[22%] max-h-28 min-h-16 w-[22%] max-w-28 min-w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-slate-900 bg-white text-sm font-bold text-slate-900 shadow-[0_4px_0_#1c1917] hover:bg-amber-50 disabled:cursor-default disabled:opacity-80 sm:text-base"
      >
        {animate ? '…' : 'Spin'}
      </button>
      <svg viewBox="0 0 28 24" className="absolute top-[3%] left-1/2 z-10 h-6 w-7 -translate-x-1/2 drop-shadow" aria-hidden>
        <path d="M14 23 L2 2 H26 Z" fill="#0f172a" />
      </svg>
    </div>
  );
}
