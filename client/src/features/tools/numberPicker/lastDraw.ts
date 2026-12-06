/**
 * The latest number draw, kept on this device so a quiz can read it later.
 * `numbers` is what landed on screen, in the order they were drawn.
 */
export type NumberDraw = {
  numbers: number[];
  min: number;
  max: number;
  drawnAt: string;
};

const KEY = 'quizme.tools.lastNumberDraw';
export const NUMBER_DRAW_EVENT = 'quizme:number-draw';

export function saveLastDraw(draw: NumberDraw) {
  try {
    localStorage.setItem(KEY, JSON.stringify(draw));
  } catch {
    /* The draw still shows on screen if storage is unavailable. */
  }
  window.dispatchEvent(new CustomEvent<NumberDraw>(NUMBER_DRAW_EVENT, { detail: draw }));
}

const HISTORY_KEY = 'quizme.tools.numberHistory';

export function readDrawHistory(): NumberDraw[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as NumberDraw[]) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function rememberDraw(draw: NumberDraw) {
  saveLastDraw(draw);
  const history = [draw, ...readDrawHistory()].slice(0, 8);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    /* The latest draw is already stored. */
  }
  return history;
}

export function readLastDraw(): NumberDraw | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as NumberDraw;
    if (!parsed || !Array.isArray(parsed.numbers)) return null;
    return parsed;
  } catch {
    return null;
  }
}
