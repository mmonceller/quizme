type FullscreenEl = HTMLElement & { webkitRequestFullscreen?: () => void };
type FullscreenDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };

export function fullscreenElement() {
  const doc = document as FullscreenDoc;
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

/** Cover the monitor. Fails quietly when the browser will not allow it. */
export function enterFullscreen(node: HTMLElement = document.documentElement) {
  const el = node as FullscreenEl;
  if (typeof el.requestFullscreen === 'function') return el.requestFullscreen().catch(() => {});
  el.webkitRequestFullscreen?.();
}

export function exitFullscreen() {
  const doc = document as FullscreenDoc;
  if (!fullscreenElement()) return;
  if (document.exitFullscreen) return document.exitFullscreen().catch(() => {});
  doc.webkitExitFullscreen?.();
}
