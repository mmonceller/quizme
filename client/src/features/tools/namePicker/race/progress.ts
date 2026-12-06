const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * 0 at the start, 1 at the finish. The chosen winner is ahead at the end.
 * Other lanes can lead in the middle, then fall back.
 */
export function laneProgress(t: number, index: number, winner: number): number {
  const ease = 1 - Math.pow(1 - t, 2.4);
  const wobble = Math.sin(t * Math.PI * (3 + (index % 4)) + index * 1.7) * 0.035;
  if (index === winner) {
    return clamp(ease + Math.sin(t * Math.PI * 2.2) * 0.025, 0, 1);
  }
  const cap = 0.62 + ((index * 37) % 30) / 100;
  const burst = (index % 2 === 0 ? Math.sin(t * Math.PI) * 0.14 : Math.sin(t * Math.PI * 1.35 + 1) * 0.07) * (1 - t);
  return clamp(ease * cap + wobble + burst, 0, Math.min(0.93, cap + 0.05));
}
