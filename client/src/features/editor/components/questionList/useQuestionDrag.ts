import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

interface Drag {
  from: number;
  /** Insertion index in the full list, before the row that currently sits there. */
  over: number;
}

function scrollableParent(el: Element | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node) {
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight) return node;
    node = node.parentElement;
  }
  return null;
}

/** Pointer drag that reorders by index. `over` is where the item would be inserted. */
export function useQuestionDrag(onMove: (from: number, to: number) => void) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;

  useEffect(() => {
    if (!drag) return;
    const previousCursor = document.body.style.cursor;
    const previousSelect = document.body.style.userSelect;
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
    return () => {
      document.body.style.cursor = previousCursor;
      document.body.style.userSelect = previousSelect;
    };
  }, [drag]);

  const start = (from: number) => (event: ReactPointerEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const pointerId = event.pointerId;
    const startY = event.clientY;
    let moved = false;
    const next = { from, over: from };
    dragRef.current = next;
    setDrag(next);

    const update = (clientX: number, clientY: number) => {
      const hit = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('[data-q-index]');
      if (!hit) return;
      const index = Number(hit.dataset.qIndex);
      const current = dragRef.current;
      if (current && !Number.isNaN(index)) {
        const rect = hit.getBoundingClientRect();
        const over = clientY > rect.top + rect.height / 2 ? index + 1 : index;
        if (current.over !== over) {
          const updated = { ...current, over };
          dragRef.current = updated;
          setDrag(updated);
        }
      }
      const scroller = scrollableParent(hit);
      if (!scroller) return;
      const box = scroller.getBoundingClientRect();
      if (clientY - box.top < 36) scroller.scrollTop -= 14;
      else if (box.bottom - clientY < 36) scroller.scrollTop += 14;
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      if (Math.abs(ev.clientY - startY) > 4) moved = true;
      ev.preventDefault();
      update(ev.clientX, ev.clientY);
    };
    const finish = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      const current = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (moved) {
        const swallow = (click: Event) => {
          click.stopPropagation();
          click.preventDefault();
          window.removeEventListener('click', swallow, true);
        };
        window.addEventListener('click', swallow, true);
      }
      if (!current) return;
      let to = current.over;
      if (to > current.from) to -= 1;
      if (to !== current.from) onMoveRef.current(current.from, to);
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  };

  return { drag, start };
}

export function dropEdge(index: number, total: number, drag: Drag | null): 'before' | 'after' | null {
  if (!drag || drag.over === drag.from || drag.over === drag.from + 1) return null;
  if (drag.over === index) return 'before';
  if (drag.over === total && index === total - 1) return 'after';
  return null;
}
