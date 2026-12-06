const PREFIX = 'quizme.tools.';

export function loadString(key: string, fallback: string) {
  try {
    return localStorage.getItem(PREFIX + key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveString(key: string, value: string) {
  try {
    localStorage.setItem(PREFIX + key, value);
  } catch {
    /* Private mode or a full disk should not block the picker. */
  }
}

export function loadBool(key: string, fallback: boolean) {
  const raw = loadString(key, '');
  if (raw === '1') return true;
  if (raw === '0') return false;
  return fallback;
}
