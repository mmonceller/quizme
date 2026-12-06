import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { Button, Card, Field, Textarea, Toggle } from '@/components/ui';
import { cn } from '@/lib/utils';
import { usePresent } from '../present/usePresent';
import { randomIndex } from '../random';
import { loadBool, loadString, saveString } from '../storage';
import { MarbleRun } from './marbleRun/MarbleRun';
import { clampRaceSeconds, DEFAULT_RACE_SECONDS } from './timer/duration';
import { RaceTimer } from './timer/RaceTimer';
import { NAME_MODES, isNameMode, type NameMode, type RaceKind } from './modes';
import { parseNames, removeName } from './names';
import { RaceTrack } from './race/RaceTrack';
import { SpinWheel } from './spinWheel/SpinWheel';
import { isWheelTheme, type WheelThemeId } from './spinWheel/themes';
import { WheelThemePicker } from './spinWheel/WheelThemePicker';
import { WinnerModal } from './spinWheel/WinnerModal';
import { playWinnerSound, primeWinnerSound } from './winnerSound';

type Round = { names: string[]; winner: number };

export function NamePicker() {
  const [text, setText] = useState(() => loadString('names', ''));
  const [mode, setMode] = useState<NameMode>(() => {
    const saved = loadString('nameMode', 'wheel');
    return isNameMode(saved) ? saved : 'wheel';
  });
  const [removeWinner, setRemoveWinner] = useState(() => loadBool('removeWinner', false));
  const [raceSeconds, setRaceSeconds] = useState(() => clampRaceSeconds(Number(loadString('raceSeconds', String(DEFAULT_RACE_SECONDS)))));
  const [wheelTheme, setWheelTheme] = useState<WheelThemeId>(() => {
    const saved = loadString('wheelTheme', 'classic');
    return isWheelTheme(saved) ? saved : 'classic';
  });
  const [round, setRound] = useState<Round | null>(null);
  const [runId, setRunId] = useState(0);
  const [running, setRunning] = useState(false);
  const [winnerOpen, setWinnerOpen] = useState(false);

  const finished = useRef(false);
  const roundRef = useRef<Round | null>(null);
  const removeRef = useRef(removeWinner);
  const modeRef = useRef(mode);
  removeRef.current = removeWinner;
  modeRef.current = mode;

  const names = useMemo(() => parseNames(text), [text]);
  const stageNames = round?.names ?? names;
  const winnerName = round && !running ? round.names[round.winner] : null;
  const modeMeta = NAME_MODES.find((item) => item.id === mode) ?? NAME_MODES[0];
  const { open: presenting, enter, exit } = usePresent();

  useEffect(() => saveString('names', text), [text]);
  useEffect(() => saveString('nameMode', mode), [mode]);
  useEffect(() => saveString('removeWinner', removeWinner ? '1' : '0'), [removeWinner]);
  useEffect(() => saveString('raceSeconds', String(raceSeconds)), [raceSeconds]);
  useEffect(() => saveString('wheelTheme', wheelTheme), [wheelTheme]);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    setRunning(false);
    playWinnerSound();
    if (modeRef.current === 'wheel') {
      setWinnerOpen(true);
      return;
    }
    const current = roundRef.current;
    if (removeRef.current && current) setText((prev) => removeName(prev, current.names[current.winner]));
  }, []);

  const start = (source?: string[]) => {
    const list = source ?? names;
    if (running || list.length === 0) return;
    primeWinnerSound();
    const next = { names: [...list], winner: randomIndex(list.length) };
    roundRef.current = next;
    finished.current = false;
    setWinnerOpen(false);
    setRound(next);
    setRunId((id) => id + 1);
    setRunning(true);
  };

  const spinAgain = () => {
    let list = names;
    if (removeWinner && winnerName) {
      const nextText = removeName(text, winnerName);
      setText(nextText);
      list = parseNames(nextText);
    }
    if (list.length === 0) {
      setWinnerOpen(false);
      setRound(null);
      return;
    }
    start(list);
  };

  const begin = () => start();

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <Card>
        <Field label="Names" hint="One name on each line.">
          <Textarea
            value={text}
            disabled={running}
            rows={8}
            placeholder={'Maya\nJonah\nElena\nSam'}
            onChange={(event) => {
              setText(event.target.value);
              if (!running) {
                setRound(null);
                setWinnerOpen(false);
              }
            }}
          />
        </Field>
        <p className="mt-2 text-xs text-slate-500">{names.length === 1 ? '1 name' : `${names.length} names`}</p>

        <div className="mt-4 grid grid-cols-3 gap-1.5 lg:grid-cols-2">
          {NAME_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={running}
              aria-pressed={mode === item.id}
              onClick={() => {
                setMode(item.id);
                if (item.id !== 'wheel') setWinnerOpen(false);
              }}
              className={cn(
                'rounded-lg border px-2 py-2 text-[13px] font-medium disabled:opacity-50',
                mode === item.id ? 'border-brand-700 bg-brand-50 text-brand-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {mode === 'wheel' && (
          <div className="mt-4">
            <WheelThemePicker value={wheelTheme} disabled={running} onChange={setWheelTheme} />
          </div>
        )}

        <div className="mt-4">
          <RaceTimer seconds={raceSeconds} disabled={running} onChange={setRaceSeconds} />
        </div>

        {mode !== 'wheel' && (
          <div className="mt-4">
            <Toggle
              checked={removeWinner}
              onChange={setRemoveWinner}
              disabled={running}
              label="Remove the winner"
              description="The name comes off the list after it wins."
            />
          </div>
        )}

        <div className="mt-5 flex gap-2">
          <Button className="flex-1" disabled={running || names.length === 0} onClick={begin}>
            {running ? 'Picking…' : modeMeta.action}
          </Button>
          <Button variant="secondary" disabled={names.length === 0} onClick={enter} icon={<Maximize2 className="h-4 w-4" />}>
            Present
          </Button>
        </div>
      </Card>

      <div
        className={cn(
          presenting ? 'fixed inset-0 z-[60] flex flex-col' : 'min-w-0',
          presenting && (mode === 'marble' ? 'bg-[#f6d7a7]' : 'bg-[#7ec8f0]'),
        )}
      >
        {presenting && (
          <div className="flex items-center justify-between gap-3 px-4 py-2">
            <p className="min-w-0 truncate font-serif text-3xl text-slate-900 sm:text-5xl" aria-live="polite">
              {running ? 'Picking…' : winnerName ?? 'Ready'}
            </p>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
              {mode === 'wheel' && <WheelThemePicker value={wheelTheme} disabled={running} compact onChange={setWheelTheme} />}
              <RaceTimer seconds={raceSeconds} disabled={running} compact onChange={setRaceSeconds} />
              <Button onClick={begin} disabled={running || names.length === 0}>
                {running ? 'Picking…' : modeMeta.action}
              </Button>
              <Button variant="secondary" onClick={exit}>
                Exit
              </Button>
            </div>
          </div>
        )}
        <div className={presenting ? 'min-h-0 flex-1 px-2 pb-2' : undefined}>
          <Card className={cn('min-w-0', presenting && 'flex h-full min-h-0 flex-col border-0 bg-transparent p-0 shadow-none', presenting && mode === 'wheel' && 'items-center justify-center')}>
            {!presenting && (
              <div className="mb-4 flex min-h-12 items-center justify-center text-center" aria-live="polite">
                {running ? (
                  <p className="text-sm text-slate-500">Picking a name…</p>
                ) : winnerName ? (
                  <p className="font-serif text-4xl text-slate-900">{winnerName}</p>
                ) : (
                  <p className="text-sm text-slate-400">The name will show up here</p>
                )}
              </div>
            )}

            {stageNames.length === 0 ? (
              <p className="py-16 text-center text-sm text-slate-500">Add a few names, then start.</p>
            ) : mode === 'wheel' ? (
              <>
                <SpinWheel
                  names={stageNames}
                  winner={round?.winner ?? null}
                  runId={round ? runId : 0}
                  animate={running}
                  seconds={raceSeconds}
                  theme={wheelTheme}
                  present={presenting}
                  onSpin={begin}
                  onDone={finish}
                />
                {winnerOpen && winnerName && (
                  <WinnerModal
                    name={winnerName}
                    remove={removeWinner}
                    canSpin={!running && names.length > 0}
                    onRemoveChange={setRemoveWinner}
                    onSpinAgain={spinAgain}
                    onClose={() => setWinnerOpen(false)}
                  />
                )}
              </>
            ) : mode === 'marble' ? (
              <MarbleRun key={round ? runId : 'ready'} names={stageNames} winner={round?.winner ?? null} running={running} seconds={raceSeconds} present={presenting} onDone={finish} />
            ) : (
              <RaceTrack key={round ? runId : 'ready'} names={stageNames} winner={round?.winner ?? null} running={running} kind={mode as RaceKind} seconds={raceSeconds} present={presenting} onDone={finish} />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
