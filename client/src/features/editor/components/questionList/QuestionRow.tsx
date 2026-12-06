import { forwardRef, type PointerEvent as ReactPointerEvent } from 'react';
import { Copy, GripVertical, Trash2 } from 'lucide-react';
import type { Question } from '@shared/types';
import { cn } from '@/lib/utils';
import { IconAlert } from '@/components/icons';
import { typeMeta } from '../questionTypes';
import { questionWarning } from '../../state/questionWarnings';
import { excerpt } from './excerpt';

interface Props {
  question: Question;
  index: number;
  active: boolean;
  selecting: boolean;
  checked: boolean;
  dragging: boolean;
  drop?: 'before' | 'after' | null;
  onSelect: () => void;
  onToggleCheck: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  /** Absent while a filtered list would make a drop land in the wrong place. */
  onDragStart?: (event: ReactPointerEvent) => void;
}

const iconBtn = 'rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700';

export const QuestionRow = forwardRef<HTMLDivElement, Props>(function QuestionRow(
  { question, index, active, selecting, checked, dragging, drop, onSelect, onToggleCheck, onDuplicate, onDelete, onDragStart },
  ref,
) {
  const meta = typeMeta(question.type);
  const warning = questionWarning(question);

  return (
    <div
      ref={ref}
      data-q-index={index}
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      className={cn(
        'group relative flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2.5 transition-colors',
        active ? 'border-brand-600 bg-white ring-1 ring-brand-600' : 'border-slate-200 bg-white hover:border-slate-300',
        dragging && 'opacity-50',
        drop === 'before' && 'before:absolute before:inset-x-2 before:-top-[5px] before:z-10 before:h-0.5 before:rounded-full before:bg-brand-600',
        drop === 'after' && 'after:absolute after:inset-x-2 after:-bottom-[5px] after:z-10 after:h-0.5 after:rounded-full after:bg-brand-600',
      )}
    >
      {selecting ? (
        <input
          type="checkbox"
          checked={checked}
          onClick={(e) => e.stopPropagation()}
          onChange={onToggleCheck}
          aria-label={`Select question ${index + 1}`}
          className="mt-0.5 h-4 w-4 shrink-0 accent-brand-700"
        />
      ) : (
        <span className={cn('w-5 shrink-0 pt-px text-right text-sm tabular-nums', active ? 'font-medium text-brand-700' : 'text-slate-400')}>
          {index + 1}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <meta.icon className="h-3 w-3" /> {meta.label}
        </div>
        <div className="mt-0.5 line-clamp-2 text-sm text-slate-800">{excerpt(question)}</div>
        {warning && (
          <div className="mt-1 flex items-center gap-1 text-xs text-amber-700">
            <IconAlert className="h-3.5 w-3.5 shrink-0" /> {warning}
          </div>
        )}
      </div>
      {!selecting && (
        <div className="flex shrink-0 items-center">
          {onDragStart && (
            <button
              type="button"
              aria-label="Drag to reorder"
              title="Drag to reorder"
              onPointerDown={onDragStart}
              onClick={(e) => e.stopPropagation()}
              className={cn(iconBtn, 'cursor-grab touch-none active:cursor-grabbing')}
            >
              <GripVertical className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label="Duplicate question"
            title="Duplicate"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            className={iconBtn}
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Delete question"
            title="Delete"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className={cn(iconBtn, 'hover:bg-rose-50 hover:text-rose-700')}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
});
