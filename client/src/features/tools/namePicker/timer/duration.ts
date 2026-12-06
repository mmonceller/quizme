/** Shortest and longest countdown the presenter can set. */
export const MIN_RACE_SECONDS = 1;
export const MAX_RACE_SECONDS = 10 * 60;
export const DEFAULT_RACE_SECONDS = 6;

export function clampRaceSeconds(seconds: number) {
  if (!Number.isFinite(seconds)) return DEFAULT_RACE_SECONDS;
  return Math.min(MAX_RACE_SECONDS, Math.max(MIN_RACE_SECONDS, Math.round(seconds)));
}

/** Milliseconds the animation and the on-screen clock both use. */
export function raceDuration(seconds: number) {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 450;
  return clampRaceSeconds(seconds) * 1000;
}

export function formatClock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
