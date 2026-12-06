export function parseNames(text: string): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const name = line.trim();
    if (!name) continue;
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}

/** Drop the first line that matches `name`, keeping every other line as typed. */
export function removeName(text: string, name: string): string {
  const target = name.toLocaleLowerCase();
  let removed = false;
  return text
    .split(/\r?\n/)
    .filter((line) => {
      if (!removed && line.trim().toLocaleLowerCase() === target) {
        removed = true;
        return false;
      }
      return true;
    })
    .join('\n');
}
