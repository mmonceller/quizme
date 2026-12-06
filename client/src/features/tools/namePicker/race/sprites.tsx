import type { RaceKind } from '../modes';

const stroke = '#1c1917';

/** Cartoon racer. `--bob` is -1..1 and `--spin` is 0..1, set on a parent during the race. */
export function RacerSprite({ kind, color, accent }: { kind: RaceKind; color: string; accent: string }) {
  const ratio = kind === 'duck' ? '148 / 112' : kind === 'horse' ? '240 / 150' : '168 / 96';
  return (
    <div className="h-full w-auto" style={{ aspectRatio: ratio, transform: 'translateY(calc(var(--bob) * 4px))' }}>
      {kind === 'duck' ? <Duck color={color} /> : kind === 'horse' ? <Horse color={color} accent={accent} /> : <Car color={color} />}
    </div>
  );
}

function Duck({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 148 112" className="h-full w-full overflow-visible" aria-hidden>
      <ellipse cx="62" cy="104" rx="40" ry="6" fill="#fff" opacity="0.45" />
      <path d="M16 74c-12 1-14 14 1 13" fill={color} stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
      <ellipse cx="62" cy="78" rx="40" ry="26" fill={color} stroke={stroke} strokeWidth="5" />
      <ellipse cx="70" cy="84" rx="14" ry="10" fill="#fffef6" stroke={stroke} strokeWidth="3.5" />
      <ellipse cx="54" cy="74" rx="12" ry="7" fill="#fff" fillOpacity="0.4" stroke={stroke} strokeWidth="3" />
      <circle cx="100" cy="44" r="28" fill={color} stroke={stroke} strokeWidth="5" />
      <path d="M118 40 L146 52 L118 66 Z" fill="#ff9f1a" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
      <path d="M126 51 H140" stroke="#c2410c" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="108" cy="38" r="10" fill="#fff" stroke={stroke} strokeWidth="4" />
      <circle cx="111" cy="38" r="4.4" fill={stroke} />
      <ellipse cx="100" cy="30" rx="7" ry="3" fill="#fff" opacity="0.8" />
    </svg>
  );
}

function Horse({ color, accent }: { color: string; accent: string }) {
  const hoof = '#1c1917';
  return (
    <svg viewBox="0 0 240 150" className="h-full w-full overflow-visible" aria-hidden>
      <ellipse cx="118" cy="142" rx="62" ry="6" fill="#000" opacity="0.14" />
      <path d="M46 78c-24 6-30 32-8 34 4-14 8-24 16-30" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      <path d="M58 108 L34 132 L48 136 L70 112 Z" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      <path d="M34 132 L28 140 L46 138 Z" fill={hoof} />
      <path d="M78 112 L72 136 L90 136 L96 112 Z" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      <path d="M72 136 L68 144 L90 142 Z" fill={hoof} />
      <ellipse cx="112" cy="92" rx="54" ry="28" fill={color} stroke={stroke} strokeWidth="4" />
      <path d="M124 108 L158 128 L172 118 L136 98 Z" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      <path d="M158 128 L168 136 L180 128 Z" fill={hoof} />
      <path d="M132 104 L150 132 L166 126 L146 98 Z" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      <path d="M150 132 L146 140 L166 136 Z" fill={hoof} />
      <path d="M156 72c-6-20 4-36 20-40 4 12-4 18-12 24-8 4-10 12-8 16z" fill="#3f2a1d" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
      <path
        d="M154 102 L148 80 C154 64 170 52 184 50 L176 30 L192 50 L198 28 L216 52 C232 50 242 60 238 72 L232 82 L210 84 C196 86 184 76 172 78 C162 82 156 92 154 102 Z"
        fill={color}
        stroke={stroke}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M118 72h28c2 10-4 18-12 20h-10c-8-2-12-10-6-20z" fill={accent} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="214" cy="64" r="5" fill="#fff" stroke={stroke} strokeWidth="3" />
      <circle cx="216" cy="64" r="2.2" fill={stroke} />
      <ellipse cx="232" cy="76" rx="2" ry="1.4" fill={stroke} />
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
