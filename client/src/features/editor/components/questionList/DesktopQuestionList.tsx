import { useState } from 'react';
import { Copy, Plus, Trash2 } from 'lucide-react';
import { Toggle } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { QuestionListProps } from './types';
import { SortableQuestions } from './SortableQuestions';

export function DesktopQuestionList({
  questions,
  selectedId,
  onSelect,
  onMove,
  onDuplicate,
  onDelete,
  onDuplicateMany,
  onDeleteMany,
  onAdd,
}: QuestionListProps) {
  const [selecting, setSelecting] = useState(false);
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const ids = [...checked].filter((id) => questions.some((q) => q.id === id));
  const allChecked = questions.length > 0 && ids.length === questions.length;

  const setSelectingMode = (on: boolean) => {
    setSelecting(on);
    if (!on) setChecked(new Set());
  };

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="hidden lg:block">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <span className="text-[13px] font-medium uppercase tracking-wider text-slate-500">Questions</span>
        <span className="text-xs tabular-nums text-slate-400">{questions.length}</span>
      </div>
      {questions.length > 0 && (
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <label className="flex items-center gap-2 text-xs text-slate-500">
            Select
            <Toggle checked={selecting} onChange={setSelectingMode} />
          </label>
          {selecting && (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setChecked(allChecked ? new Set() : new Set(questions.map((q) => q.id)))}
                className="mr-1 text-xs text-slate-500 hover:text-slate-800"
              >
                {allChecked ? 'Clear' : 'All'}
              </button>
              <span className="mr-1 text-xs tabular-nums text-slate-400">{ids.length}</span>
              <button
                type="button"
                aria-label="Duplicate selected"
                title="Duplicate selected"
                disabled={ids.length === 0}
                onClick={() => {
                  onDuplicateMany(ids);
                  setSelectingMode(false);
                }}
                className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-800 disabled:opacity-30"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Delete selected"
                title="Delete selected"
                disabled={ids.length === 0}
                onClick={() => {
                  void onDeleteMany(ids).then((removed) => {
                    if (removed) setSelectingMode(false);
                  });
                }}
                className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
      <SortableQuestions
        items={questions.map((question, index) => ({ question, index }))}
        total={questions.length}
        selectedId={selectedId}
        selecting={selecting}
        checked={checked}
        dragEnabled
        onSelect={onSelect}
        onToggleCheck={toggle}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMove={onMove}
      />
      <button
        onClick={onAdd}
        className={cn(
          'mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-2.5 text-sm text-slate-600 transition-colors hover:border-slate-400 hover:bg-white hover:text-slate-900',
        )}
      >
        <Plus className="h-4 w-4" /> Add question
      </button>
    </div>
  );
}
