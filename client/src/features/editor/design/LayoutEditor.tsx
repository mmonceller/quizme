import { useRef } from 'react';
import { AlignCenter, AlignLeft, AlignRight, AlignVerticalJustifyCenter, AlignVerticalJustifyEnd, AlignVerticalJustifyStart } from 'lucide-react';
import { DEFAULT_ITEM_LAYOUT, mergeLayout } from '@shared/defaults';
import type { AlignX, AlignY, ItemLayout, Theme } from '@shared/types';
import { Field } from '@/components/ui';
import { cn } from '@/lib/utils';
import { themeBackgroundStyle } from '@/features/player/theme/themeStyles';

const ALIGNS_X: { value: AlignX; icon: typeof AlignLeft; label: string }[] = [
  { value: 'left', icon: AlignLeft, label: 'Left' },
  { value: 'center', icon: AlignCenter, label: 'Center' },
  { value: 'right', icon: AlignRight, label: 'Right' },
];

const ALIGNS_Y: { value: AlignY; icon: typeof AlignVerticalJustifyStart; label: string }[] = [
  { value: 'top', icon: AlignVerticalJustifyStart, label: 'Top' },
  { value: 'center', icon: AlignVerticalJustifyCenter, label: 'Middle' },
  { value: 'bottom', icon: AlignVerticalJustifyEnd, label: 'Bottom' },
];

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function flowPosition(alignX: AlignX, alignY: AlignY) {
  return {
    x: alignX === 'left' ? 22 : alignX === 'right' ? 78 : 50,
    y: alignY === 'top' ? 22 : alignY === 'bottom' ? 78 : 50,
  };
}

export function LayoutEditor({
  value,
  theme,
  onChange,
}: {
  value: Partial<ItemLayout> | undefined;
  theme: Theme;
  onChange: (layout: Partial<ItemLayout> | undefined) => void;
}) {
  const layout = mergeLayout(value);
  const padRef = useRef<HTMLDivElement>(null);
  const free = layout.x != null && layout.y != null;
  const pos = free ? { x: layout.x!, y: layout.y! } : flowPosition(layout.alignX, layout.alignY);
  const boxWidth = layout.width ?? 70;

  const set = (patch: Partial<ItemLayout>) => {
    const next = { ...layout, ...patch };
    const unchanged =
      next.alignX === DEFAULT_ITEM_LAYOUT.alignX &&
      next.alignY === DEFAULT_ITEM_LAYOUT.alignY &&
      next.x == null &&
      next.y == null &&
      next.width == null;
    onChange(unchanged ? undefined : next);
  };

  const placeFromEvent = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    set({
      x: Math.round(clamp(((clientX - rect.left) / rect.width) * 100, 8, 92)),
      y: Math.round(clamp(((clientY - rect.top) / rect.height) * 100, 8, 92)),
    });
  };

  return (
    <div className="space-y-5">
      <Field label="Align on the stage" hint="Moves the whole question. Use text style below to align the words inside it.">
        <div className="flex flex-wrap gap-2">
          {ALIGNS_X.map((a) => (
            <button
              key={a.value}
              type="button"
              onClick={() => set({ alignX: a.value, x: null, y: null })}
              aria-pressed={!free && layout.alignX === a.value}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-[13px] font-medium',
                !free && layout.alignX === a.value
                  ? 'border-brand-700 bg-brand-700 text-white'
                  : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50',
              )}
            >
              <a.icon className="h-4 w-4" /> {a.label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {ALIGNS_Y.map((a) => (
            <button
              key={a.value}
              type="button"
              onClick={() => set({ alignY: a.value, x: null, y: null })}
              aria-pressed={!free && layout.alignY === a.value}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-[13px] font-medium',
                !free && layout.alignY === a.value
                  ? 'border-brand-700 bg-brand-700 text-white'
                  : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50',
              )}
            >
              <a.icon className="h-4 w-4" /> {a.label}
            </button>
          ))}
        </div>
      </Field>

      <Field
        label="Place freely"
        hint="Drag the box to line the question up with a background image. Click an align button above to snap back."
      >
        <div
          ref={padRef}
          className="relative aspect-video cursor-crosshair overflow-hidden rounded-lg border border-slate-200"
          style={themeBackgroundStyle(theme)}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
            placeFromEvent(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (e.buttons !== 1) return;
            placeFromEvent(e.clientX, e.clientY);
          }}
        >
          <div
            className={cn(
              'pointer-events-none absolute rounded-md border-2 shadow-sm',
              free ? 'border-white bg-white/50' : 'border-white/70 bg-white/35',
            )}
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              width: `${boxWidth}%`,
              height: '28%',
              transform: 'translate(-50%, -50%)',
            }}
          />
          <span className="pointer-events-none absolute right-2 bottom-2 rounded bg-black/45 px-1.5 py-0.5 text-[10px] font-medium text-white">
            {free ? `${layout.x}%, ${layout.y}%` : 'Aligned'}
          </span>
        </div>
      </Field>

      <Field label={`Content width${layout.width != null ? ` (${layout.width}%)` : ' (quiz default)'}`}>
        <input
          type="range"
          min={30}
          max={100}
          value={layout.width ?? 80}
          onChange={(e) => set({ width: Number(e.target.value) })}
          className="w-full accent-brand-600"
          aria-label="Content width"
        />
        <button
          type="button"
          onClick={() => set({ width: null })}
          className={cn('mt-1.5 text-xs font-medium', layout.width == null ? 'text-brand-700' : 'text-slate-500 hover:text-slate-800')}
        >
          Use quiz width
        </button>
      </Field>
    </div>
  );
}
