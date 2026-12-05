import { useEffect, useState } from 'react';
import type { Answer, Question, QuizSettings } from '@shared/types';
import { withItemSettings } from '@shared/itemAppearance';
import { effectiveSeconds } from '@shared/rules';
import { QuestionCard } from '@/features/player/components/QuestionCard';
import { Timer } from '@/features/player/components/Timer';
import { themeBackgroundStyle } from '@/features/player/theme/themeStyles';
import { ItemPlacement } from '@/features/player/theme/ItemPlacement';
import { Segmented } from '@/components/ui';
import { prepareQuestions } from '@/features/player/engine/prepare';
import { resolveDisplay } from '@/features/player/theme/DisplayContext';
import { cn } from '@/lib/utils';

/** Scaled-down live rendering of a question exactly as players will see it. */
export function LivePreview({
  question,
  settings,
  title = 'Quiz name',
}: {
  question: Question | undefined;
  settings: QuizSettings;
  title?: string;
}) {
  const [view, setView] = useState<'question' | 'answer'>('question');
  const [answer, setAnswer] = useState<Answer | undefined>(undefined);
  const [displayQ, setDisplayQ] = useState<Question | undefined>(question);
  const itemSettings = withItemSettings(settings, question);
  const display = resolveDisplay(itemSettings);
  const showQuizTitle = display.showQuizTitle !== false;
  const showProgress = display.showProgress !== false;
  const headerInFlow = showQuizTitle || showProgress;

  useEffect(() => {
    setAnswer(undefined);
    setDisplayQ(question ? prepareQuestions([question], { ...settings, shuffleChoices: false }, false)[0] : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question]);

  const seconds = question ? effectiveSeconds(question, settings) : 0;
  const timerCorner = {
    'bottom-left': 'bottom-3 left-3',
    'bottom-right': 'bottom-3 right-3',
    'top-left': 'top-3 left-3',
    'top-right': 'top-3 right-3',
  }[settings.timer.position];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[13px] font-medium uppercase tracking-wider text-slate-500">Preview</span>
        {question?.type !== 'info' && (
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { value: 'question', label: 'Question' },
              { value: 'answer', label: 'Answer' },
            ]}
          />
        )}
      </div>
      <div
        className={cn(
          'relative flex min-h-72 flex-col overflow-hidden rounded-xl border border-slate-200 px-2 pb-16',
          headerInFlow ? 'pt-0' : 'pt-2',
        )}
        style={{ ...themeBackgroundStyle(itemSettings.theme), color: itemSettings.theme.textColor }}
      >
        {headerInFlow && (
          <div className="flex items-center gap-2 px-1 py-2">
            <div className="min-w-0 flex-1">
              {showQuizTitle && <div className="truncate text-[11px] font-semibold opacity-80">{title}</div>}
              {showProgress && (
                <div className={cn('h-1 overflow-hidden rounded-full', showQuizTitle && 'mt-1')} style={{ background: `${itemSettings.theme.accent}33` }}>
                  <div className="h-full w-1/3 rounded-full" style={{ background: itemSettings.theme.accent }} />
                </div>
              )}
            </div>
            {showProgress && (
              <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums" style={{ background: itemSettings.theme.cardBg }}>
                1 / 10
              </span>
            )}
          </div>
        )}
        {displayQ && question ? (
          <ItemPlacement layout={question.placement} display={display} preview>
            <QuestionCard
              number={question.type === 'info' ? undefined : 1}
              question={displayQ}
              solution={view === 'answer' ? question : null}
              settings={itemSettings}
              answer={answer}
              onAnswer={setAnswer}
              interactive={settings.interactive && question.type !== 'info'}
              locked={view === 'answer'}
              compact
            />
          </ItemPlacement>
        ) : (
          <div className="flex h-60 items-center justify-center text-center font-semibold opacity-70">Add a question to see it here</div>
        )}
        {seconds > 0 && (
          <div className={`absolute ${timerCorner} origin-bottom scale-75`}>
            <Timer inline total={seconds} remaining={seconds * 0.65} settings={settings.timer} accent={itemSettings.theme.accent} />
          </div>
        )}
      </div>
      <p className="mt-2.5 text-center text-xs text-slate-500">
        {settings.interactive ? 'Try answering. This is how participants will see it.' : 'Presentation mode: answers are not collected.'}
      </p>
    </div>
  );
}
