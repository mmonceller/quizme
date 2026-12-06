import { useEffect, useMemo, useRef, useState } from 'react';
import { ListChecks, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { questionWarning } from '../../state/questionWarnings';
import { typeMeta } from '../questionTypes';
import { BatchActions } from './BatchActions';
import { excerpt } from './excerpt';
import { SortableQuestions } from './SortableQuestions';
import type { QuestionListProps } from './types';
import { useQuestionSelection } from './useQuestionSelection';

type Props = QuestionListProps & { open: boolean; onClose: () => void; startSelecting?: boolean };

/** Full, searchable question list in a bottom sheet. */
export function QuestionPickerSheet({
  open,
  onClose,
  startSelecting = false,
  questions,
  selectedId,
  onSelect,
  onMove,
  onDuplicate,
  onDelete,
  onDuplicateMany,
  onDeleteMany,
  onAdd,
}: Props) {
  const [query, setQuery] = useState('');
  const [issuesOnly, setIssuesOnly] = useState(false);
  const activeRef = useRef<HTMLDivElement>(null);
  const { selecting, setSelectingMode, begin, checked, ids, toggle, toggleAll } = useQuestionSelection(questions.map((q) => q.id));
  const warnings = questions.filter((q) => questionWarning(q)).length;

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setIssuesOnly(false);
    begin(startSelecting);
    requestAnimationFrame(() => activeRef.current?.scrollIntoView({ block: 'center' }));
    // Reset filters each time the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, startSelecting]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const asNumber = /^\d+$/.test(q) ? Number(q) : null;
    return questions
      .map((question, index) => ({ question, index }))
      .filter(({ question, index }) => {
        if (issuesOnly && !questionWarning(question)) return false;
        if (!q) return true;
        if (asNumber !== null && index + 1 === asNumber) return true;
        return (
          excerpt(question).toLowerCase().includes(q) || typeMeta(question.type).label.toLowerCase().includes(q)
        );
      });
  }, [questions, query, issuesOnly]);

  const filtering = !!query.trim() || issuesOnly;
  const visibleIds = visible.map(({ question }) => question.id);
  const allVisibleChecked = visibleIds.length > 0 && visibleIds.every((id) => checked.has(id));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Questions"
      description={`${questions.length} questions${warnings ? ` · ${warnings} need attention` : ''}`}
      footer={
        <Button
          className="w-full"
          icon={<Plus className="h-4 w-4" />}
          onClick={() => {
            onClose();
            onAdd();
          }}
        >
          Add question
        </Button>
      }
    >
      <div className="sticky -top-6 z-10 -mx-6 -mt-6 mb-3 space-y-2.5 border-b border-slate-100 bg-white px-6 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search text, type, or number"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            />
          </div>
          {questions.length > 0 && (
            <button
              type="button"
              aria-pressed={selecting}
              aria-label={selecting ? 'Done selecting' : 'Select questions'}
              title={selecting ? 'Done' : 'Select'}
              onClick={() => setSelectingMode(!selecting)}
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
                selecting ? 'border-brand-700 bg-brand-50 text-brand-700' : 'border-slate-300 text-slate-500',
              )}
            >
              <ListChecks className="h-4 w-4" />
            </button>
          )}
        </div>
        {selecting && (
          <div className="flex justify-end">
            <BatchActions
              count={ids.length}
              allChecked={allVisibleChecked}
              onToggleAll={() => toggleAll(visibleIds)}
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
          </div>
        )}
        {warnings > 0 && (
          <button
            onClick={() => setIssuesOnly((v) => !v)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              issuesOnly ? 'border-amber-600 bg-amber-50 text-amber-800' : 'border-slate-200 text-slate-600',
            )}
          >
            Needs attention · {warnings}
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No questions match.</p>
      ) : (
        <SortableQuestions
          items={visible}
          total={questions.length}
          selectedId={selectedId}
          selecting={selecting}
          checked={checked}
          dragEnabled={!filtering}
          activeRef={activeRef}
          activeRefId={selectedId}
          onSelect={(id) => {
            if (selecting) {
              toggle(id);
              return;
            }
            onSelect(id);
            onClose();
          }}
          onToggleCheck={toggle}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
          onMove={onMove}
        />
      )}
    </Modal>
  );
}
