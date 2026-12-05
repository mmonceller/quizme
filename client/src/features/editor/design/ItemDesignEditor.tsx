import { DEFAULT_DISPLAY, mergeDisplay, mergeTheme } from '@shared/defaults';
import type { CardStyle, DisplaySettings, Question, QuizSettings, StageWidth, Theme } from '@shared/types';
import { Field, Segmented, Select, Toggle } from '@/components/ui';
import { FONT_OPTIONS, fontStack } from '@/lib/fonts';
import { StyleEditor } from '../components/StyleEditor';
import { BackgroundPicker } from './BackgroundPicker';
import { ColorField } from './ColorField';
import { LayoutEditor } from './LayoutEditor';

const WIDTHS: { value: StageWidth; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'wide', label: 'Wide' },
  { value: 'full', label: 'Full' },
];

const CARD_STYLES: { value: CardStyle; label: string }[] = [
  { value: 'card', label: 'Card' },
  { value: 'borderless', label: 'No border' },
  { value: 'none', label: 'No card' },
];

const THEME_COLOR_KEYS = ['accent', 'textColor', 'choiceText', 'cardBg', 'choiceBg'] as const;

function hasThemeOverride(theme: Partial<Theme> | undefined) {
  if (!theme) return false;
  return Boolean(theme.background || theme.backgroundImage || theme.fontFamily || THEME_COLOR_KEYS.some((k) => theme[k]));
}

export function ItemDesignEditor({
  question: q,
  settings,
  onChange,
}: {
  question: Question;
  settings: QuizSettings;
  onChange: (patch: Partial<Question>) => void;
}) {
  const theme = mergeTheme(settings.theme, q.theme);
  const display = mergeDisplay(settings.display, q.display);
  const customBg = !!(q.theme && (q.theme.background || q.theme.backgroundImage !== undefined));
  const customColors = !!(q.theme && (q.theme.accent || q.theme.textColor || q.theme.choiceText || q.theme.cardBg || q.theme.choiceBg || q.theme.fontFamily));
  const customDisplay = !!q.display;

  const setTheme = (patch: Partial<Theme>) => onChange({ theme: { ...q.theme, ...patch } });
  const setDisplay = (patch: Partial<DisplaySettings>) => onChange({ display: { ...display, ...patch } });

  const clearThemeKeys = (keys: (keyof Theme)[]) => {
    if (!q.theme) return;
    const next = { ...q.theme };
    for (const k of keys) delete next[k];
    onChange({ theme: hasThemeOverride(next) ? next : undefined });
  };

  return (
    <div className="space-y-8">
      <section>
        <h4 className="mb-3 text-sm font-semibold text-slate-900">Placement</h4>
        <LayoutEditor value={q.placement} theme={theme} onChange={(placement) => onChange({ placement })} />
      </section>

      <section className="border-t border-slate-100 pt-6">
        <Toggle
          checked={customBg}
          onChange={(on) => {
            if (on) setTheme({ background: settings.theme.background, backgroundImage: settings.theme.backgroundImage, overlay: settings.theme.overlay });
            else clearThemeKeys(['background', 'backgroundImage', 'overlay']);
          }}
          label="Custom background for this item"
          description="Use a different color, gradient, or image than the rest of the quiz."
        />
        {customBg && (
          <div className="mt-4">
            <BackgroundPicker key={q.id} theme={theme} onChange={setTheme} />
          </div>
        )}
      </section>

      <section className="border-t border-slate-100 pt-6">
        <Toggle
          checked={customColors}
          onChange={(on) => {
            if (on) {
              setTheme({
                accent: settings.theme.accent,
                textColor: settings.theme.textColor,
                choiceText: settings.theme.choiceText,
                cardBg: settings.theme.cardBg,
                choiceBg: settings.theme.choiceBg,
                fontFamily: settings.theme.fontFamily,
              });
            } else {
              clearThemeKeys(['accent', 'textColor', 'choiceText', 'cardBg', 'choiceBg', 'fontFamily', 'presetId']);
            }
          }}
          label="Custom colors & font for this item"
        />
        {customColors && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <ColorField label="Accent" value={theme.accent} onChange={(accent) => setTheme({ accent })} />
            <ColorField label="Main text" value={theme.textColor} onChange={(textColor) => setTheme({ textColor })} />
            <ColorField label="Choice text" value={theme.choiceText} onChange={(choiceText) => setTheme({ choiceText })} />
            <ColorField label="Card background" value={theme.cardBg} onChange={(cardBg) => setTheme({ cardBg })} />
            <ColorField label="Answer area background" value={theme.choiceBg} onChange={(choiceBg) => setTheme({ choiceBg })} />
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-slate-700">Base font</span>
              <Select value={theme.fontFamily} onChange={(e) => setTheme({ fontFamily: e.target.value })} style={{ fontFamily: fontStack(theme.fontFamily) }}>
                {FONT_OPTIONS.filter((f) => f.value !== 'inherit').map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </Select>
            </label>
            <div className="sm:col-span-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => setTheme({ cardBg: 'transparent' })} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
                Transparent card
              </button>
              <button type="button" onClick={() => setTheme({ choiceBg: 'transparent' })} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
                Transparent answer area
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="border-t border-slate-100 pt-6">
        <Toggle
          checked={customDisplay}
          onChange={(on) => onChange({ display: on ? { ...DEFAULT_DISPLAY, ...settings.display } : undefined })}
          label="Custom width & container for this item"
        />
        {customDisplay && (
          <div className="mt-4 space-y-4">
            <Field label="Width">
              <Segmented value={display.width} onChange={(width) => setDisplay({ width })} options={WIDTHS} />
            </Field>
            <Field label="Container">
              <Segmented value={display.cardStyle} onChange={(cardStyle) => setDisplay({ cardStyle })} options={CARD_STYLES} />
            </Field>
          </div>
        )}
      </section>

      <section className="border-t border-slate-100 pt-6">
        <Toggle
          checked={!!q.questionStyle}
          onChange={(on) => onChange({ questionStyle: on ? { ...settings.questionStyle } : undefined })}
          label={q.type === 'info' ? 'Custom heading style' : 'Custom question text style'}
        />
        {q.questionStyle && (
          <div className="mt-3">
            <StyleEditor value={{ ...settings.questionStyle, ...q.questionStyle }} onChange={(questionStyle) => onChange({ questionStyle })} />
          </div>
        )}
      </section>

      <section className="border-t border-slate-100 pt-6">
        <Toggle
          checked={!!q.choiceStyle}
          onChange={(on) => onChange({ choiceStyle: on ? { ...settings.choiceStyle } : undefined })}
          label={q.type === 'info' ? 'Custom body text style' : 'Custom answer / passage text style'}
          description={q.type === 'fill_blank' ? 'This styles the fill-in-the-blank passage, including left/right alignment.' : undefined}
        />
        {q.choiceStyle && (
          <div className="mt-3">
            <StyleEditor value={{ ...settings.choiceStyle, ...q.choiceStyle }} onChange={(choiceStyle) => onChange({ choiceStyle })} />
          </div>
        )}
      </section>
    </div>
  );
}

export function itemDesignSummary(q: Question): string {
  const bits: string[] = [];
  if (q.placement?.x != null) bits.push('placed freely');
  else if (q.placement?.alignX && q.placement.alignX !== 'center') bits.push(`align ${q.placement.alignX}`);
  if (q.theme) bits.push('custom look');
  if (q.questionStyle || q.choiceStyle) bits.push('custom text');
  if (q.display) bits.push('custom size');
  return bits.length ? bits.join(' · ') : 'Using quiz design';
}
