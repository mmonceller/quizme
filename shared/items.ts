import type { InfoQuestion, Question } from './types.ts';

export function isInfoItem(q: Question): q is InfoQuestion {
  return q.type === 'info';
}

export function isScoredItem(q: Question): boolean {
  return q.type !== 'info';
}

export function scoredQuestions(items: Question[]): Question[] {
  return items.filter(isScoredItem);
}

/** 1-based scored-question number, or null for info cards. */
export function questionNumber(items: Question[], index: number): number | null {
  const item = items[index];
  if (!item || isInfoItem(item)) return null;
  return items.slice(0, index + 1).filter(isScoredItem).length;
}

/**
 * Shuffle scored questions but keep info cards in place so they still introduce
 * the section that follows them.
 */
export function shuffleKeepingSections<T extends { type: string }>(items: T[], shuffleFn: (batch: T[]) => T[]): T[] {
  const out: T[] = [];
  let batch: T[] = [];
  const flush = () => {
    if (batch.length) out.push(...shuffleFn(batch));
    batch = [];
  };
  for (const item of items) {
    if (item.type === 'info') {
      flush();
      out.push(item);
    } else {
      batch.push(item);
    }
  }
  flush();
  return out;
}
