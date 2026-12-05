import { mergeDisplay, mergeTheme } from './defaults.ts';
import type { Question, QuizSettings } from './types.ts';

/** Quiz settings with this item's theme and display overrides applied. */
export function withItemSettings(settings: QuizSettings, item?: Question | null): QuizSettings {
  if (!item) return settings;
  return {
    ...settings,
    theme: mergeTheme(settings.theme, item.theme),
    display: mergeDisplay(settings.display, item.display),
  };
}
