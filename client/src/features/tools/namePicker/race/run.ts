import { DEFAULT_RACE_SECONDS, raceDuration } from '../timer/duration';

/**
 * Runs the race clock. `t` goes from 0 to 1, and `remainingMs` hits 0 as the winner finishes.
 * A timeout keeps the race moving if animation frames are paused.
 */
export function startRace(onFrame: (t: number, remainingMs: number) => void, onDone: () => void, seconds = DEFAULT_RACE_SECONDS) {
  const duration = raceDuration(seconds);
  const start = performance.now();
  let frame = 0;
  let timer = 0;
  let stopped = false;

  const tick = (now: number) => {
    if (stopped) return;
    window.cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    const t = Math.min(1, (now - start) / duration);
    onFrame(t, duration * (1 - t));
    if (t < 1) {
      frame = window.requestAnimationFrame(tick);
      timer = window.setTimeout(() => tick(performance.now()), 32);
    } else onDone();
  };

  onFrame(0, duration);
  frame = window.requestAnimationFrame(tick);
  timer = window.setTimeout(() => tick(performance.now()), 32);
  return () => {
    stopped = true;
    window.cancelAnimationFrame(frame);
    window.clearTimeout(timer);
  };
}
