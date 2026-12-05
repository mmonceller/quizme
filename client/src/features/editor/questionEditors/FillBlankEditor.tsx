import { useRef } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Plus } from 'lucide-react';
import type { AlignX, FillBlankQuestion } from '@shared/types';
import { letterBlankPattern, parseBlanks } from '@shared/blanks';
import { fillBlankLineSpacing } from '@shared/fillBlankLayout';
import { TextWithBreaks } from '@/components/common/TextWithBreaks';
import { LetterSlotPreview } from '@/features/player/answers/LetterSlots';
import { Button, Textarea, Toggle } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { TypeEditorProps } from './types';
import { FillBlankLayoutPicker } from './FillBlankLayoutPicker';
import { FillBlankLineSpacing } from './FillBlankLineSpacing';

const ALIGNS: { value: AlignX; icon: typeof AlignLeft; label: string }[] = [
  { value: 'left', icon: AlignLeft, label: 'Align left' },
  { value: 'center', icon: AlignCenter, label: 'Align center' },
  { value: 'right', icon: AlignRight, label: 'Align right' },
];

export function FillBlankEditor({ q, onChange }: TypeEditorProps<FillBlankQuestion>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const segments = parseBlanks(q.text);

  /** Wraps the selected text as a blank, or inserts a placeholder blank at the cursor. */
  const insertBlank = () => {
    const el = ref.current;
    const start = el?.selectionStart ?? q.text.length;
    const end = el?.selectionEnd ?? q.text.length;
    const selected = q.text.slice(start, end).trim() || 'answer';
    const next = `${q.text.slice(0, start)}[[${selected}]]${q.text.slice(end)}`;
    onChange({ text: next });
    requestAnimationFrame(() => {
      el?.focus();
      const pos = start + selected.length + 4;
      el?.setSelectionRange(pos, pos);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-500">
            Write the sentence and put answers in double brackets: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">The sky is [[blue]].</code>{' '}
            Use <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">|</code> for alternatives: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">[[grey|gray]]</code>
          </p>
          <Button size="sm" variant="soft" onClick={insertBlank} icon={<Plus className="h-4 w-4" />}>
            Make blank
          </Button>
        </div>
        <Textarea
          ref={ref}
          value={q.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder={"The [[sun]] rises in the [[east]].\n\nA new paragraph still keeps its blank line."}
          className="min-h-[160px] whitespace-pre-wrap font-mono text-sm"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-400">Tip: select a word, then tap “Make blank”. Blank lines are kept.</p>
          <div className="flex items-center gap-1">
            {ALIGNS.map((a) => {
              const active = (q.choiceStyle?.align ?? 'left') === a.value;
              return (
                <button
                  key={a.value}
                  type="button"
                  aria-label={a.label}
                  aria-pressed={active}
                  onClick={() => onChange({ choiceStyle: { ...q.choiceStyle, align: a.value } })}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-md border',
                    active ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50',
                  )}
                >
                  <a.icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-3">
          <FillBlankLineSpacing q={q} onChange={onChange} />
        </div>
      </div>
      {segments.some((s) => s.kind === 'blank') && (
        <div className="rounded-xl bg-slate-50 p-4">
          <div className="mb-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">Participants will see</div>
          <div className="whitespace-pre-wrap" style={{ textAlign: q.choiceStyle?.align ?? 'left', lineHeight: fillBlankLineSpacing(q) }}>
            {segments.map((s, i) =>
              s.kind === 'text' ? (
                <TextWithBreaks key={i} text={s.value} />
              ) : q.letterBlanks ? (
                <LetterSlotPreview key={i} pattern={letterBlankPattern(s.answers[0] ?? '') || '_'} />
              ) : (
                <span key={i} className="mx-1 inline-block min-w-16 rounded-md border border-dashed border-brand-400 bg-white px-2 text-center text-sm leading-7 font-medium text-brand-700">
                  {s.answers.join(' / ') || '?'}
                </span>
              ),
            )}
          </div>
        </div>
      )}
      <FillBlankLayoutPicker q={q} onChange={onChange} />
      <Toggle
        checked={!!q.letterBlanks}
        onChange={(letterBlanks) => onChange({ letterBlanks })}
        label="Show each letter as a blank"
        description="A box per letter, so people can see how long the word is. Spaces and punctuation stay visible. Uses the first answer when there are alternatives."
      />
      <Toggle checked={q.caseSensitive} onChange={(caseSensitive) => onChange({ caseSensitive })} label="Case sensitive" />
    </div>
  );
}
