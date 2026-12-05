import type { Question } from '@shared/types';

export function excerpt(q: Question) {
  const text =
    q.type === 'info'
      ? q.prompt || q.body
      : q.type === 'fill_blank' && !q.prompt.trim()
        ? q.text.replace(/\[\[(.*?)\]\]/g, '___')
        : q.prompt;
  return text.trim() || (q.type === 'info' ? 'Untitled card' : 'Untitled question');
}
