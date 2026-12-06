import { Plus } from 'lucide-react';
import { Toggle } from '@/components/ui';
import { cn } from '@/lib/utils';
import { BatchActions } from './BatchActions';
import { SortableQuestions } from './SortableQuestions';
import type { QuestionListProps } from './types';
import { useQuestionSelection } from './useQuestionSelection';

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
  const { selecting, setSelectingMode, checked, ids, allChecked, toggle, toggleAll } = useQuestionSelection(
    questions.map((q) => q.id),
  );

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
            <BatchActions
              count={ids.length}
              allChecked={allChecked}
              onToggleAll={() => toggleAll(questions.map((q) => q.id))}
              onDuplicate={() => {
                onDuplicateMany(ids);
                setSelectingMode(false);
              }}
              onDelete={() => {
                void onDeleteMany(ids).then((removed) => {
                  if (removed) setSelectingMode(false);
                });
              }}
            />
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
