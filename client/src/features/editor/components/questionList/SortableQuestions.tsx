import type { RefObject } from 'react';
import type { Question } from '@shared/types';
import { QuestionRow } from './QuestionRow';
import { dropEdge, useQuestionDrag } from './useQuestionDrag';

export function SortableQuestions({
  items,
  total,
  selectedId,
  selecting,
  checked,
  dragEnabled,
  activeRef,
  activeRefId,
  onSelect,
  onToggleCheck,
  onDuplicate,
  onDelete,
  onMove,
}: {
  items: { question: Question; index: number }[];
  total: number;
  selectedId: string | null;
  selecting: boolean;
  checked: ReadonlySet<string>;
  dragEnabled: boolean;
  activeRef?: RefObject<HTMLDivElement | null>;
  activeRefId?: string | null;
  onSelect: (id: string) => void;
  onToggleCheck: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (from: number, to: number) => void;
}) {
  const { drag, start } = useQuestionDrag(onMove);

  return (
    <div className="space-y-1.5">
      {items.map(({ question, index }) => (
        <QuestionRow
          key={question.id}
          ref={question.id === activeRefId ? activeRef : undefined}
          question={question}
          index={index}
          active={question.id === selectedId}
          selecting={selecting}
          checked={checked.has(question.id)}
          dragging={drag?.from === index}
          drop={dropEdge(index, total, drag)}
          onSelect={() => onSelect(question.id)}
          onToggleCheck={() => onToggleCheck(question.id)}
          onDuplicate={() => onDuplicate(question.id)}
          onDelete={() => onDelete(question.id)}
          onDragStart={dragEnabled && !selecting ? start(index) : undefined}
        />
      ))}
    </div>
  );
}
