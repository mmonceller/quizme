import type { QuestionImageFit } from './types.ts';

export function questionImageFit(fit?: QuestionImageFit): QuestionImageFit {
  return fit === 'fit' || fit === 'fill' ? fit : 'original';
}