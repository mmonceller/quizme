import { DEFAULT_DISPLAY } from '@shared/defaults';
import type { CardStyle, DisplaySettings, QuizSettings, StageWidth } from '@shared/types';
import { Card, Field, Segmented, Toggle } from '@/components/ui';

const WIDTHS: { value: StageWidth; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'wide', label: 'Wide (90%)' },
  { value: 'full', label: 'Full width' },
];

const CARD_STYLES: { value: CardStyle; label: string }[] = [
  { value: 'card', label: 'Card with border' },
  { value: 'borderless', label: 'No border' },
  { value: 'none', label: 'No card' },
];

export function LayoutCard({ settings, onChange }: { settings: QuizSettings; onChange: (patch: Partial<QuizSettings>) => void }) {
  const display = { ...DEFAULT_DISPLAY, ...settings.display };
  const set = (patch: Partial<DisplaySettings>) => onChange({ display: { ...display, ...patch } });

  return (
    <Card title="Layout" description="How much of the screen each question uses and what surrounds it.">
      <div className="space-y-5">
        <Field label="Question width on desktop" hint="Text and choices scale up to fill the space.">
          <Segmented value={display.width} onChange={(width) => set({ width })} options={WIDTHS} />
        </Field>
        <Field label="Question container">
          <Segmented value={display.cardStyle} onChange={(cardStyle) => set({ cardStyle })} options={CARD_STYLES} />
        </Field>
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <Toggle checked={display.choiceBorders} onChange={(choiceBorders) => set({ choiceBorders })} label="Borders around choices" description="Selected and revealed answers are always outlined." />
          <Toggle checked={display.showQuestionType} onChange={(showQuestionType) => set({ showQuestionType })} label="Show question type" description="The small label above the question, like “Multiple choice”." />
          <Toggle checked={display.showPoints} onChange={(showPoints) => set({ showPoints })} label="Show points" description="How many points the question is worth." />
          <Toggle checked={display.showQuizTitle} onChange={(showQuizTitle) => set({ showQuizTitle })} label="Show quiz name" description="The quiz title at the top of the screen while playing or presenting." />
          <Toggle checked={display.showProgress} onChange={(showProgress) => set({ showProgress })} label="Show progress" description="The question number (1 / 10) and the progress bar at the top." />
          <Toggle checked={display.showQuestionNumber} onChange={(showQuestionNumber) => set({ showQuestionNumber })} label="Show question number" description="The “Question 1” label on the card." />
        </div>
      </div>
    </Card>
  );
}
