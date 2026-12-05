import type { Answer, Question, QuizSettings } from '@shared/types';
import { isFillBlankTwoColumn } from '@shared/fillBlankLayout';
import { TextWithBreaks } from '@/components/common/TextWithBreaks';
import { mergeStyle, textStyleCss } from '../theme/themeStyles';
import { ThemedCard } from '../theme/ThemedStage';
import { QuestionImage } from './QuestionImage';
import { DisplayProvider, resolveDisplay } from '../theme/DisplayContext';
import { cn } from '@/lib/utils';
import type { AnswerViewProps } from '../answers/types';
import { MultipleChoiceView } from '../answers/MultipleChoiceView';
import { TrueFalseView } from '../answers/TrueFalseView';
import { IdentificationView } from '../answers/IdentificationView';
import { FillBlankView } from '../answers/FillBlankView';
import { MatchingView } from '../answers/MatchingView';
import { EnumerationView } from '../answers/EnumerationView';
import { SequencingView } from '../answers/SequencingView';
import { WordSearchView } from '../answers/wordSearch';
import { MazeView } from '../answers/maze';

export const QUESTION_TYPE_LABELS: Record<Question['type'], string> = {
  multiple_choice: 'Multiple choice',
  true_false: 'True or false',
  identification: 'Identification',
  fill_blank: 'Fill in the blanks',
  matching: 'Matching type',
  enumeration: 'Enumeration',
  sequencing: 'Sequencing',
  word_search: 'Word search',
  maze: 'Maze',
  info: 'Info',
};

function AnswerArea(props: AnswerViewProps) {
  const { q, solution } = props;
  switch (q.type) {
    case 'multiple_choice':
      return <MultipleChoiceView {...props} q={q} solution={solution as typeof q | null} />;
    case 'true_false':
      return <TrueFalseView {...props} q={q} solution={solution as typeof q | null} />;
    case 'identification':
      return <IdentificationView {...props} q={q} solution={solution as typeof q | null} />;
    case 'fill_blank':
      return <FillBlankView {...props} q={q} solution={solution as typeof q | null} />;
    case 'matching':
      return <MatchingView {...props} q={q} solution={solution as typeof q | null} />;
    case 'enumeration':
      return <EnumerationView {...props} q={q} solution={solution as typeof q | null} />;
    case 'sequencing':
      return <SequencingView {...props} q={q} solution={solution as typeof q | null} />;
    case 'word_search':
      return <WordSearchView {...props} q={q} solution={solution as typeof q | null} />;
    case 'maze':
      return <MazeView {...props} q={q} solution={solution as typeof q | null} />;
    case 'info':
      return null;
  }
}

interface QuestionCardProps {
  question: Question;
  solution: Question | null;
  settings: QuizSettings;
  answer: Answer | undefined;
  onAnswer?: (answer: Answer) => void;
  interactive: boolean;
  locked: boolean;
  number?: number;
  compact?: boolean;
  /** Stretch to the parent's height on sm+ screens (used by the player stage). */
  fill?: boolean;
}

const FILL = 'sm:flex sm:h-full sm:min-h-0 sm:flex-1 sm:flex-col';

export function QuestionCard({ question, solution, settings, answer, onAnswer, interactive, locked, number, compact, fill = false }: QuestionCardProps) {
  const theme = settings.theme;
  const display = resolveDisplay(settings);
  const layoutAlign = question.placement?.alignX ? { align: question.placement.alignX } : undefined;
  const qStyle = mergeStyle({ ...settings.questionStyle, ...layoutAlign }, question.questionStyle);
  const cStyle = mergeStyle({ ...settings.choiceStyle, ...layoutAlign }, question.choiceStyle);
  const qCss = textStyleCss(compact ? { ...qStyle, fontSize: Math.min(qStyle.fontSize, 22) } : qStyle, theme, theme.textColor, compact ? 1 : undefined);
  const cCss = textStyleCss(compact ? { ...cStyle, fontSize: Math.min(cStyle.fontSize, 17) } : cStyle, theme, theme.choiceText, compact ? 1 : undefined);
  const isInfo = question.type === 'info';
  const twoColFill = isFillBlankTwoColumn(question);
  const showPrompt = isInfo ? !!question.prompt.trim() : Boolean(question.prompt.trim() || question.type !== 'fill_blank');
  const showNumber = !isInfo && number !== undefined && display.showQuestionNumber !== false;
  const showType = display.showQuestionType;
  const showMeta = isInfo ? showType : showNumber || showType || display.showPoints;
  const padding = display.cardStyle === 'none' ? 'clamp(4px, 1cqi, 16px)' : compact ? 'clamp(16px, 3cqi, 24px)' : 'clamp(20px, 3.5cqi, 56px)';
  const paddingTop = showMeta
    ? padding
    : display.cardStyle === 'none'
      ? 'clamp(4px, 1cqi, 12px)'
      : compact
        ? 'clamp(12px, 2.2cqi, 18px)'
        : 'clamp(12px, 2.4cqi, 36px)';
  const grow = fill || twoColFill;

  return (
    <DisplayProvider value={{ ...display, fill }}>
      <div className={cn('@container', grow && FILL)}>
        <ThemedCard theme={theme} variant={display.cardStyle} style={{ padding, paddingTop }} className={cn(grow && FILL)}>
          <div className={cn('@container', grow && FILL)}>
            {showMeta && (
              <div
                className="mb-[1em] flex items-center justify-between gap-2 font-bold tracking-wide uppercase opacity-60"
                style={{ fontSize: compact ? '12px' : 'clamp(11px, 1.5cqi, 20px)' }}
              >
                <span>
                  {showNumber && `Question ${number}`}
                  {showNumber && showType && ' · '}
                  {showType && QUESTION_TYPE_LABELS[question.type]}
                </span>
                {display.showPoints && !isInfo && (
                  <span>
                    {question.points} {question.points === 1 ? 'pt' : 'pts'}
                  </span>
                )}
              </div>
            )}
            {showPrompt && (
              <h2 className="mb-[0.75em] whitespace-pre-wrap break-words" style={qCss}>
                {question.prompt || <span className="opacity-40">{isInfo ? 'Untitled card' : 'Untitled question'}</span>}
              </h2>
            )}
            {question.image && !twoColFill && <QuestionImage src={question.image} fit={question.imageFit} className="mb-5" />}
            {isInfo ? (
              question.body.trim() ? (
                <div className="whitespace-pre-wrap break-words" style={cCss}>
                  <TextWithBreaks text={question.body} />
                </div>
              ) : null
            ) : (
              <div className={cn(twoColFill && FILL)}>
                <AnswerArea
                  q={question}
                  solution={solution}
                  answer={answer}
                  onChange={onAnswer ?? (() => {})}
                  interactive={interactive}
                  locked={locked}
                  theme={theme}
                  choiceCss={cCss}
                />
              </div>
            )}
          </div>
        </ThemedCard>
      </div>
    </DisplayProvider>
  );
}
