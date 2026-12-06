import { cn } from '@/lib/utils';
import { WHEEL_THEMES, type WheelThemeId } from './themes';

/** Swatches for the spin-wheel palettes. */
export function WheelThemePicker({
  value,
  onChange,
  disabled = false,
  compact = false,
}: {
  value: WheelThemeId;
  onChange: (theme: WheelThemeId) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <div>
      <span className={cn('mb-1.5 block font-medium text-slate-700', compact ? 'sr-only' : 'text-[13px]')}>Wheel colors</span>
      <div className={cn(compact ? 'flex flex-wrap gap-1' : 'grid grid-cols-2 gap-1.5')}>
        {WHEEL_THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            aria-pressed={value === theme.id}
            aria-label={theme.label}
            disabled={disabled}
            onClick={() => onChange(theme.id)}
            className={cn(
              'flex items-center gap-1.5 rounded-lg border text-left font-medium disabled:opacity-50',
              compact ? 'px-1 py-1' : 'px-2 py-1.5 text-[13px]',
              value === theme.id ? 'border-brand-700 bg-brand-50 text-brand-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50',
            )}
          >
            <span className="flex shrink-0 overflow-hidden rounded-full border border-slate-900/15" aria-hidden>
              {theme.colors.slice(0, 4).map((color) => (
                <span key={color} className={compact ? 'h-3.5 w-1.5' : 'h-4 w-2'} style={{ backgroundColor: color }} />
              ))}
            </span>
            {!compact && theme.label}
          </button>
        ))}
      </div>
    </div>
  );
}
