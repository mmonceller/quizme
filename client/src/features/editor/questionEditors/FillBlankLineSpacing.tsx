import {
  DEFAULT_FILL_BLANK_LINE_SPACING,
  FILL_BLANK_LINE_SPACING_MAX,
  FILL_BLANK_LINE_SPACING_MIN,
  fillBlankLineSpacing,
} from '@shared/fillBlankLayout';
import type { FillBlankQuestion } from '@shared/types';
import type { TypeEditorProps } from './types';

export function FillBlankLineSpacing({ q, onChange }: TypeEditorProps<FillBlankQuestion>) {
  const value = fillBlankLineSpacing(q);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-slate-700">Line spacing</span>
        <span className="tabular-nums text-xs text-slate-500">{value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={FILL_BLANK_LINE_SPACING_MIN}
        max={FILL_BLANK_LINE_SPACING_MAX}
        step={0.05}
        value={value}
        onChange={(e) => onChange({ lineSpacing: Number(e.target.value) })}
        className="w-full accent-brand-600"
        aria-label="Line spacing"
      />
      <div className="mt-1 flex justify-between text-[11px] text-slate-400">
        <span>Tight</span>
        <button
          type="button"
          className="hover:text-slate-600"
          onClick={() => onChange({ lineSpacing: DEFAULT_FILL_BLANK_LINE_SPACING })}
        >
          Default
        </button>
        <span>Loose</span>
      </div>
    </div>
  );
}