import { DesktopQuestionList } from './DesktopQuestionList';
import { MobileQuestionList } from './MobileQuestionList';
import type { QuestionListProps } from './types';

/** Vertical list on desktop. On smaller screens, chips or a compact navigator, with batch actions in the list sheet. */
export function QuestionList(props: QuestionListProps) {
  return (
    <>
      <MobileQuestionList {...props} />
      <DesktopQuestionList {...props} />
    </>
  );
}
