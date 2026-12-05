import type { QuizSnapshot } from './types.ts';

export const QUIZ_FILE_KIND = 'quizgame.quiz';
export const QUIZ_FILE_VERSION = 2;

export interface QuizFileAsset {
  /** Original filename (e.g. `sunset.png`). */
  name: string;
  mime: string;
  /** Raw file bytes as base64. */
  data: string;
}

export interface QuizFile {
  kind: typeof QUIZ_FILE_KIND;
  version: number;
  exportedAt: string;
  quiz: QuizSnapshot;
  /** Images keyed by the URL used in the quiz (usually `/uploads/filename.png`). */
  assets?: Record<string, QuizFileAsset>;
}

export function quizFileName(title: string): string {
  const slug =
    title
      .trim()
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'quiz';
  return `${slug}.quizgame.json`;
}

export function makeQuizFile(quiz: QuizSnapshot, assets?: Record<string, QuizFileAsset>): QuizFile {
  return {
    kind: QUIZ_FILE_KIND,
    version: QUIZ_FILE_VERSION,
    exportedAt: new Date().toISOString(),
    quiz,
    ...(assets && Object.keys(assets).length ? { assets } : {}),
  };
}

function asSnapshot(value: unknown): QuizSnapshot | null {
  if (!value || typeof value !== 'object') return null;
  const quiz = value as Record<string, unknown>;
  if (typeof quiz.title !== 'string' || !Array.isArray(quiz.questions)) return null;
  return {
    title: quiz.title,
    description: typeof quiz.description === 'string' ? quiz.description : '',
    questions: quiz.questions as QuizSnapshot['questions'],
    settings: (quiz.settings ?? {}) as QuizSnapshot['settings'],
  };
}

/** Reads a `.quizgame.json` envelope or a bare snapshot. */
export function snapshotFromQuizFile(value: unknown): QuizSnapshot {
  if (!value || typeof value !== 'object') {
    throw new Error('This file is not a quiz export.');
  }
  const obj = value as Record<string, unknown>;
  const nested =
    obj.kind === QUIZ_FILE_KIND || obj.format === 'quizgame' ? asSnapshot(obj.quiz) : null;
  const snapshot = nested ?? asSnapshot(obj);
  if (!snapshot) throw new Error('This file is not a quiz export.');
  return snapshot;
}
