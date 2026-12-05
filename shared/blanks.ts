export type BlankSegment =
  | { kind: 'text'; value: string }
  | { kind: 'blank'; index: number; answers: string[] };

const BLANK_RE = /\[\[(.*?)\]\]/g;

/** Letters and digits are typed into their own boxes; everything else (spaces, punctuation) stays visible. */
export function isFillableChar(ch: string): boolean {
  return /\p{L}|\p{N}/u.test(ch);
}

/** Turns an answer into a length clue: `blue` → `____`, `New York` → `___ ____`. */
export function letterBlankPattern(answer: string): string {
  return Array.from(answer).map((ch) => (isFillableChar(ch) ? '_' : ch)).join('');
}

export function slotCount(pattern: string): number {
  return Array.from(pattern).filter((ch) => ch === '_').length;
}

export function assembleFromSlots(pattern: string, letters: string[]): string {
  let i = 0;
  let out = '';
  for (const ch of Array.from(pattern)) {
    if (ch === '_') out += letters[i++] ?? '';
    else out += ch;
  }
  return out;
}

export function splitIntoSlots(pattern: string, value: string): string[] {
  const n = slotCount(pattern);
  const letters = Array.from({ length: n }, () => '');
  if (n === 0) return letters;
  const valueChars = Array.from(value);
  const patternChars = Array.from(pattern);
  if (valueChars.length === patternChars.length) {
    let si = 0;
    patternChars.forEach((ch, i) => {
      if (ch === '_') letters[si++] = valueChars[i] ?? '';
    });
    return letters;
  }
  const fillable = valueChars.filter(isFillableChar);
  for (let i = 0; i < n; i++) letters[i] = fillable[i] ?? '';
  return letters;
}

export function parseBlanks(text: string): BlankSegment[] {
  const segments: BlankSegment[] = [];
  let last = 0;
  let index = 0;
  for (const match of text.matchAll(BLANK_RE)) {
    const start = match.index ?? 0;
    if (start > last) segments.push({ kind: 'text', value: text.slice(last, start) });
    const answers = match[1]
      .split('|')
      .map((a) => a.trim())
      .filter(Boolean);
    segments.push({ kind: 'blank', index: index++, answers });
    last = start + match[0].length;
  }
  if (last < text.length) segments.push({ kind: 'text', value: text.slice(last) });
  return segments;
}

export function countBlanks(text: string): number {
  return parseBlanks(text).filter((s) => s.kind === 'blank').length;
}

const MASK = '\u2022';
const MASK_RE = new RegExp(`^${MASK}+$`);

/**
 * Replaces every blank's answers with a same-length mask so the sentence can be shown
 * (with proportionally sized blanks) without revealing the answers.
 */
export function hideBlankAnswers(text: string, letterBlanks = false): string {
  return text.replace(BLANK_RE, (_, inner: string) => {
    if (letterBlanks) {
      const primary = inner.split('|')[0]?.trim() ?? '';
      const pattern = letterBlankPattern(primary);
      return `[[${pattern || '?'}]]`;
    }
    const longest = Math.max(1, ...inner.split('|').map((a) => a.trim().length));
    return `[[${MASK.repeat(longest)}]]`;
  });
}

export const isMaskedBlank = (answers: string[]) => answers.length === 1 && MASK_RE.test(answers[0]);

/** Text whose rendered width sets the blank's line length: the longest answer, or an average-width stand-in when masked. */
export function blankSizerText(answers: string[]): string {
  if (!answers.length) return 'xxxxx';
  if (isMaskedBlank(answers)) return 'n'.repeat(answers[0].length);
  return answers.reduce((a, b) => (b.length > a.length ? b : a));
}
