import { useState } from 'react';

/** Checkbox selection for duplicating or deleting several questions at once. */
export function useQuestionSelection(questionIds: string[]) {
  const [selecting, setSelecting] = useState(false);
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const ids = [...checked].filter((id) => questionIds.includes(id));
  const allChecked = questionIds.length > 0 && ids.length === questionIds.length;

  const setSelectingMode = (on: boolean) => {
    setSelecting(on);
    if (!on) setChecked(new Set());
  };

  /** Enter or leave selection with an empty checklist. Used when a list is opened. */
  const begin = (on: boolean) => {
    setSelecting(on);
    setChecked(new Set());
  };

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = (pool: string[]) => {
    setChecked((prev) => {
      const all = pool.length > 0 && pool.every((id) => prev.has(id));
      if (all) {
        const next = new Set(prev);
        for (const id of pool) next.delete(id);
        return next;
      }
      return new Set([...prev, ...pool]);
    });
  };

  return { selecting, setSelectingMode, begin, checked, ids, allChecked, toggle, toggleAll };
}
