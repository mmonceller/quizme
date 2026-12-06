/** Uniform index in `0 .. count-1`, without modulo bias. */
export function randomIndex(count: number): number {
  if (count <= 1) return 0;
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x1_0000_0000 / count) * count;
  let value = 0;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % count;
}

export function randomInt(min: number, max: number): number {
  return min + randomIndex(max - min + 1);
}

export function pickNumbers(min: number, max: number, count: number, unique: boolean): number[] {
  if (!unique) return Array.from({ length: count }, () => randomInt(min, max));
  const used = new Set<number>();
  const out: number[] = [];
  const span = max - min + 1;
  while (out.length < count && used.size < span) {
    const n = randomInt(min, max);
    if (used.has(n)) continue;
    used.add(n);
    out.push(n);
  }
  return out;
}
