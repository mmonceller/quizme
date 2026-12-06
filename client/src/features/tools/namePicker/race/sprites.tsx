import type { RaceKind } from '../modes';

const stroke = '#1c1917';

/** Cartoon racer. `--bob` is -1..1 and `--spin` is 0..1, set on a parent during the race. */
export function RacerSprite({ kind, color, accent, big }: { kind: RaceKind; color: string; accent: string; big?: boolean }) {
  const aspect = kind === 'duck' ? 'aspect-[170/108]' : kind === 'horse' ? 'aspect-[168/110]' : 'aspect-[168/96]';
  const box = big ? `${aspect} h-full w-auto` : 'h-16 w-28';
  return (
    <div className={box} style={{ transform: 'translateY(calc(var(--bob) * 5px))' }}>
      {kind === 'duck' ? <Duck color={color} /> : kind === 'horse' ? <Horse color={color} accent={accent} /> : <Car color={color} />}
    </div>
  );
}

function Duck({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 170 108" className="h-full w-full overflow-visible" aria-hidden>
      <path d="M8 82c16-10 34-10 50 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      <path d="M22 62c-20 0-24 22-2 22 6 0 8-4 6-8" fill={color} stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
      <ellipse cx="74" cy="70" rx="44" ry="26" fill={color} stroke={stroke} strokeWidth="5" />
      <ellipse cx="70" cy="80" rx="20" ry="12" fill="#fffef6" stroke={stroke} strokeWidth="4" />
      <path d="M62 62c14 2 22 12 16 22-10-4-22-8-30-6 2-8 8-16 14-16z" fill="#fff" fillOpacity="0.45" stroke={stroke} strokeWidth="4" />
      <circle cx="118" cy="42" r="24" fill={color} stroke={stroke} strokeWidth="5" />
      <path d="M136 36 L168 48 L136 60 Z" fill="#ff8a00" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
      <path d="M142 46 H160" stroke="#c2410c" strokeWidth="2" strokeLinecap="round" />
      <circle cx="126" cy="36" r="8" fill="#fff" stroke={stroke} strokeWidth="4" />
      <circle cx="128.5" cy="36" r="3.2" fill={stroke} />
      <ellipse cx="112" cy="30" rx="7" ry="3" fill="#fff" opacity="0.7" />
    </svg>
  );
}

function Horse({ color, accent }: { color: string; accent: string }) {
  return (
    <svg viewBox="0 0 168 110" className="h-full w-full" aria-hidden>
      <ellipse cx="78" cy="100" rx="42" ry="6" fill="#000" opacity="0.12" />
      <path d="M24 52c-16 4-14 24 2 22" fill={color} stroke={stroke} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="78" cy="64" rx="40" ry="22" fill={color} stroke={stroke} strokeWidth="4" />
      <path d="M104 54c6-22 30-30 38-16 4 8-4 18-14 22" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      <ellipse cx="142" cy="38" rx="16" ry="12" fill={color} stroke={stroke} strokeWidth="4" />
      <path d="M132 28 L136 14 L146 28" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      <path d="M116 44c8-12 14-8 8 6" fill="#3f2a1d" stroke={stroke} strokeWidth="3" />
      <circle cx="150" cy="36" r="2.5" fill={stroke} />
      <rect x="108" y="52" width="24" height="12" rx="3" fill={accent} stroke={stroke} strokeWidth="3" />
      <g style={{ transform: 'translateY(calc(var(--bob) * 3px))' }}>
        <rect x="48" y="80" width="8" height="22" rx="2" fill={color} stroke={stroke} strokeWidth="3" />
        <rect x="96" y="80" width="8" height="22" rx="2" fill={color} stroke={stroke} strokeWidth="3" />
      </g>
      <g style={{ transform: 'translateY(calc(var(--bob) * -3px))' }}>
        <rect x="64" y="80" width="8" height="22" rx="2" fill={color} stroke={stroke} strokeWidth="3" />
        <rect x="112" y="80" width="8" height="22" rx="2" fill={color} stroke={stroke} strokeWidth="3" />
      </g>
    </svg>
  );
}

function Car({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 168 96" className="h-full w-full" aria-hidden>
      <ellipse cx="84" cy="84" rx="50" ry="6" fill="#000" opacity="0.15" />
      <path d="M36 58 L52 36 H108 L124 58 Z" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      <rect x="18" y="54" width="132" height="26" rx="8" fill={color} stroke={stroke} strokeWidth="4" />
      <rect x="56" y="38" width="22" height="16" rx="3" fill="#e0f2fe" stroke={stroke} strokeWidth="3" />
      <rect x="82" y="38" width="22" height="16" rx="3" fill="#e0f2fe" stroke={stroke} strokeWidth="3" />
      <circle cx="148" cy="62" r="3" fill="#fde68a" stroke={stroke} strokeWidth="2" />
      <Wheel cx={46} cy={80} />
      <Wheel cx={122} cy={80} />
    </svg>
  );
}

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g style={{ transform: 'rotate(calc(var(--spin) * 720deg))', transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r="12" fill="#1c1917" stroke="#1c1917" strokeWidth="3" />
      <circle cx={cx} cy={cy} r="5" fill="#e7e5e4" />
      <path d={`M${cx} ${cy - 10} V${cy + 10} M${cx - 10} ${cy} H${cx + 10}`} stroke="#a8a29e" strokeWidth="2" />
    </g>
  );
}
