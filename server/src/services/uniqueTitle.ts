const TITLE_MAX = 150;

function withSuffix(base: string, n: number): string {
  const suffix = ` ${n}`;
  if (base.length + suffix.length <= TITLE_MAX) return `${base}${suffix}`;
  return `${base.slice(0, TITLE_MAX - suffix.length).trimEnd()}${suffix}`;
}

/** If `title` is already used, append 2, 3, … until it is unique. */
export function numberedTitle(title: string, existing: readonly string[]): string {
  const taken = new Set(existing.map((t) => t.trim().toLowerCase()));
  const base = title.trim();
  if (!taken.has(base.toLowerCase())) return base.slice(0, TITLE_MAX);
  for (let n = 2; n < 10_000; n++) {
    const candidate = withSuffix(base, n);
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
  return withSuffix(base, Date.now());
}
