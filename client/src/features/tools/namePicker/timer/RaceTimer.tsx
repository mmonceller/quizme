import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { MAX_RACE_SECONDS, MIN_RACE_SECONDS, clampRaceSeconds } from './duration';

/** Minutes and seconds for the race or the wheel. */
export function RaceTimer({
  seconds,
  onChange,
  disabled = false,
  compact = false,
}: {
  seconds: number;
  onChange: (seconds: number) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  const minutes = Math.floor(seconds / 60);
  const remain = seconds % 60;
  const [minuteText, setMinuteText] = useState(() => String(minutes));
  const [secondText, setSecondText] = useState(() => pad(remain));

  useEffect(() => {
    setMinuteText(String(minutes));
    setSecondText(pad(remain));
  }, [minutes, remain]);

  const commit = (nextMinutes: string, nextSeconds: string) => {
    const parsedMinutes = Number(nextMinutes);
    const parsedSeconds = Number(nextSeconds);
    if (!Number.isInteger(parsedMinutes) || !Number.isInteger(parsedSeconds) || parsedMinutes < 0 || parsedSeconds < 0 || parsedSeconds > 59) {
      setMinuteText(String(minutes));
      setSecondText(pad(remain));
      return;
    }
    onChange(clampRaceSeconds(parsedMinutes * 60 + parsedSeconds));
  };

  return (
    <div>
      <span className={cn('mb-1.5 block font-medium text-slate-700', compact ? 'sr-only' : 'text-[13px]')}>Timer</span>
      <div className="flex items-center gap-1.5">
        <StepButton label="Shorten the timer by 5 seconds" disabled={disabled || seconds <= MIN_RACE_SECONDS} compact={compact} onClick={() => onChange(clampRaceSeconds(seconds - 5))}>
          −
        </StepButton>
        <TimeField
          label="Minutes"
          value={minuteText}
          disabled={disabled}
          compact={compact}
          onChange={setMinuteText}
          onCommit={(value) => commit(value, secondText)}
        />
        <span className={cn('font-bold text-slate-400', compact ? 'text-lg' : 'text-base')} aria-hidden>
          :
        </span>
        <TimeField
          label="Seconds"
          value={secondText}
          disabled={disabled}
          compact={compact}
          onChange={setSecondText}
          onCommit={(value) => commit(minuteText, value)}
        />
        <StepButton label="Lengthen the timer by 5 seconds" disabled={disabled || seconds >= MAX_RACE_SECONDS} compact={compact} onClick={() => onChange(clampRaceSeconds(seconds + 5))}>
          +
        </StepButton>
      </div>
      {!compact && <p className="mt-1.5 text-xs text-slate-500">How long the spin or race lasts.</p>}
    </div>
  );
}

function TimeField({
  label,
  value,
  disabled,
  compact,
  onChange,
  onCommit,
}: {
  label: string;
  value: string;
  disabled: boolean;
  compact: boolean;
  onChange: (value: string) => void;
  onCommit: (value: string) => void;
}) {
  return (
    <input
      aria-label={label}
      inputMode="numeric"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 2))}
      onBlur={() => onCommit(value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.currentTarget.blur();
        }
      }}
      className={cn(
        'rounded-lg border border-slate-300 bg-white text-center font-bold text-slate-900 tabular-nums',
        'focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15',
        'disabled:bg-slate-50 disabled:text-slate-500',
        compact ? 'h-8 w-11 text-sm' : 'h-10 w-12 text-base',
      )}
    />
  );
}

function StepButton({
  label,
  disabled,
  compact,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  compact: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'rounded-lg border border-slate-300 bg-white font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40',
        compact ? 'h-8 w-8 text-lg' : 'h-10 w-10 text-xl',
      )}
    >
      {children}
    </button>
  );
}

function pad(seconds: number) {
  return String(seconds).padStart(2, '0');
}
