import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { enterFullscreen, exitFullscreen, fullscreenElement } from './fullscreen';

/** Full-screen presentation. Escape, or leaving full screen, closes it. */
export function usePresent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onChange = () => {
      if (!fullscreenElement()) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      exitFullscreen();
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange as EventListener);
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange as EventListener);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      exitFullscreen();
    };
  }, []);

  const enter = () => {
    flushSync(() => setOpen(true));
    enterFullscreen();
  };

  const exit = () => {
    setOpen(false);
    exitFullscreen();
  };

  return { open, enter, exit };
}
