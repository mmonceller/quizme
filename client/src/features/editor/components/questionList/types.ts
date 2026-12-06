import type { Question } from '@shared/types';

export interface QuestionListProps {
  questions: Question[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (from: number, to: number) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicateMany: (ids: string[]) => void;
  /** Resolves true when the questions were removed. */
  onDeleteMany: (ids: string[]) => Promise<boolean>;
  onAdd: () => void;
}
