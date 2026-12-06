import type { CSSProperties } from 'react';

const COLORS = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#fb923c', '#ec4899', '#14b8a6'];

const PIECES = Array.from({ length: 46 }, (_, index) => ({
  id: index,
  left: Math.round((index * 97) % 100),
  delay: ((index * 37) % 40) / 100,
  duration: 1.7 + ((index * 13) % 16) / 10,
  drift: `${((index % 2 === 0 ? 1 : -1) * (18 + (index % 7) * 12))}px`,
  spin: `${480 + (index % 5) * 80}deg`,
  color: COLORS[index % COLORS.length],
  width: 7 + (index % 4) * 2,
  height: 10 + (index % 3) * 3,
  radius: index % 3 === 0 ? '999px' : '2px',
}));

/** A short burst over the winner dialog. Skipped when motion is reduced. */
export function Confetti() {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {PIECES.map((piece) => (
        <span
          key={piece.id}
          className="confetti-piece absolute top-0"
          style={{
            left: `${piece.left}%`,
            width: piece.width,
            height: piece.height,
            borderRadius: piece.radius,
            backgroundColor: piece.color,
            animation: `confetti-fall ${piece.duration}s ease-in ${piece.delay}s both`,
            '--drift': piece.drift,
            '--spin': piece.spin,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
