import type { FillBlankQuestion, FillBlankQuestionSide, Question } from './types.ts';

export const DEFAULT_FILL_BLANK_LINE_SPACING = 1.45;
export const FILL_BLANK_LINE_SPACING_MIN = 1.1;
export const FILL_BLANK_LINE_SPACING_MAX = 2.6;

export function isFillBlankTwoColumn(q: Question): q is FillBlankQuestion {
  return q.type === 'fill_blank' && q.columns === 'two' && !!(q.image || q.sideText?.trim());
}

export function fillBlankQuestionSide(q: FillBlankQuestion): FillBlankQuestionSide {
  return q.questionSide === 'right' ? 'right' : 'left';
}

/** Passage line-height, clamped to the editor slider range. */
export function fillBlankLineSpacing(q: FillBlankQuestion): number {
  const n = q.lineSpacing;
  if (typeof n !== 'number' || Number.isNaN(n)) return DEFAULT_FILL_BLANK_LINE_SPACING;
  return Math.min(FILL_BLANK_LINE_SPACING_MAX, Math.max(FILL_BLANK_LINE_SPACING_MIN, n));
}
