import { useEffect, useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { Button, Card, Field, Input, Toggle } from '@/components/ui';
import { cn } from '@/lib/utils';
import { usePresent } from '../present/usePresent';
import { pickNumbers, randomInt } from '../random';
import { loadBool, loadString, saveString } from '../storage';
import { rememberDraw, readDrawHistory, type NumberDraw } from './lastDraw';

function storedInt(key: string, fallback: number) {
  const value = Number(loadString(key, String(fallback)));
  return Number.isInteger(value) ? value : fallback;
}

function problem(min: number, max: number, count: number, unique: boolean) {
  if (!Number.isInteger(min) || !Number.isInteger(max) || !Number.isInteger(count)) return 'Use whole numbers.';
  if (max < min) return 'The end of the range has to be at least the start.';
  if (count < 1) return 'Draw at least one number.';
  if (count > 12) return 'Draw up to 12 numbers at a time.';
  if (unique && count > max - min + 1) return 'That range does not have enough numbers to avoid repeats.';
  return null;
}

export function NumberPicker() {
  const [min, setMin] = useState(() => storedInt('numberMin', 1));
  const [max, setMax] = useState(() => storedInt('numberMax', 10));
  const [count, setCount] = useState(() => storedInt('numberCount', 1));
  const [unique, setUnique] = useState(() => loadBool('numberUnique', true));
  const [display, setDisplay] = useState<number[] | null>(null);
  const [rolling, setRolling] = useState(false);
  const [rollId, setRollId] = useState(0);
  const { open: present, enter, exit } = usePresent();
  const [history, setHistory] = useState<NumberDraw[]>(() => readDrawHistory());
  const resultRef = useRef<NumberDraw | null>(null);

  const error = problem(min, max, count, unique);

  useEffect(() => saveString('numberMin', String(min)), [min]);
  useEffect(() => saveString('numberMax', String(max)), [max]);
  useEffect(() => saveString('numberCount', String(count)), [count]);
  useEffect(() => saveString('numberUnique', unique ? '1' : '0'), [unique]);

  useEffect(() => {
    if (rollId === 0) return;
    const result = resultRef.current;
    if (!result) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const land = () => {
      setDisplay(result.numbers);
      setRolling(false);
      setHistory(rememberDraw(result));
    };
    if (reduced) {
      land();
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      if ((now - start) / 1600 >= 1) {
        land();
        return;
      }
      setDisplay(result.numbers.map(() => randomInt(result.min, result.max)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [rollId]);

  const draw = () => {
    if (error || rolling) return;
    const numbers = pickNumbers(min, max, count, unique);
    const next: NumberDraw = { numbers, min, max, drawnAt: new Date().toISOString() };
    resultRef.current = next;
    setDisplay(numbers.map(() => randomInt(min, max)));
    setRolling(true);
    setRollId((id) => id + 1);
  };

  const show = () => {
    if (error) return;
    if (display == null && !rolling) draw();
    enter();
  };

  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card>
          <div className="grid grid-cols-2 gap-3">
            <Field label="From">
              <Input inputMode="numeric" value={Number.isNaN(min) ? '' : min} onChange={(event) => setMin(event.target.value === '' ? Number.NaN : Number(event.target.value))} />
            </Field>
            <Field label="To">
              <Input inputMode="numeric" value={Number.isNaN(max) ? '' : max} onChange={(event) => setMax(event.target.value === '' ? Number.NaN : Number(event.target.value))} />
            </Field>
          </div>
          <Field label="How many" className="mt-4">
            <Input inputMode="numeric" value={Number.isNaN(count) ? '' : count} onChange={(event) => setCount(event.target.value === '' ? Number.NaN : Number(event.target.value))} />
          </Field>
          {count > 1 && (
            <div className="mt-4">
              <Toggle checked={unique} onChange={setUnique} label="No repeats" description="Each number in this draw is different." />
            </div>
          )}
          {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={draw} disabled={!!error || rolling}>
              {rolling ? 'Drawing…' : 'Draw'}
            </Button>
            <Button variant="secondary" onClick={show} disabled={!!error} icon={<Maximize2 className="h-4 w-4" />}>
              Present
            </Button>
          </div>
        </Card>

        <Card>
          <NumberStage numbers={display} rolling={rolling} />
          {history.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-[13px] font-medium uppercase tracking-wider text-slate-500">Came up</p>
              <div className="flex flex-wrap gap-1.5">
                {history.map((draw) => (
                  <span key={draw.drawnAt} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                    {draw.numbers.join(', ')}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {present && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white" role="dialog" aria-label="Number on screen">
          <div className="flex items-center justify-end gap-2 px-4 py-4">
            <Button variant="secondary" onClick={draw} disabled={!!error || rolling}>
              {rolling ? 'Drawing…' : 'Draw again'}
            </Button>
            <button type="button" onClick={exit} className="rounded-md p-2 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center px-6 pb-16">
            <NumberStage numbers={display} rolling={rolling} screen />
          </div>
        </div>
      )}
    </>
  );
}

function NumberStage({ numbers, rolling, screen = false }: { numbers: number[] | null; rolling: boolean; screen?: boolean }) {
  if (!numbers || numbers.length === 0) {
    return <p className={cn('py-16 text-center font-serif text-5xl', screen ? 'text-slate-600' : 'text-slate-300')}>Draw</p>;
  }
  const single = numbers.length === 1;
  return (
    <div className={cn('flex min-h-48 flex-wrap items-center justify-center gap-x-8 gap-y-3', rolling && 'opacity-80')} aria-live="polite">
      {numbers.map((number, index) => (
        <span
          key={`${index}-${rolling ? 'roll' : 'set'}`}
          className={cn('font-serif tabular-nums', screen ? 'text-white' : 'text-slate-900')}
          style={{
            fontSize: screen
              ? single
                ? 'clamp(7rem, 32vw, 18rem)'
                : 'clamp(3.5rem, 12vw, 8rem)'
              : single
                ? '7.5rem'
                : numbers.length < 5
                  ? '4.5rem'
                  : '2.75rem',
          }}
        >
          {number}
        </span>
      ))}
    </div>
  );
}
