import { useState } from 'react';
import { ListChecks } from 'lucide-react';
import { cn } from '@/lib/utils';
import { QuestionChipStrip } from './QuestionChipStrip';
import { QuestionNavigator } from './QuestionNavigator';
import { QuestionPickerSheet } from './QuestionPickerSheet';
import { useOverflows } from './useOverflows';
import type { QuestionListProps } from './types';

/** Chip strip, or a prev/next bar once the chips no longer fit. Batch actions live in the list sheet. */
export function MobileQuestionList(props: QuestionListProps) {
  const [stripRef, overflows] = useOverflows<HTMLDivElement>([props.questions.length]);
  const [sheet, setSheet] = useState<null | 'browse' | 'select'>(null);

  return (
    <div className="relative lg:hidden">
      <div className={cn('flex items-center gap-1.5', overflows && 'pointer-events-none invisible absolute inset-x-0 top-0')}>
        <QuestionChipStrip ref={stripRef} {...props} hidden={overflows} className="min-w-0 flex-1" />
        {props.questions.length > 0 && (
          <button
            type="button"
            onClick={() => setSheet('select')}
            tabIndex={overflows ? -1 : undefined}
            aria-label="Select questions"
            title="Select questions"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500"
          >
            <ListChecks className="h-4 w-4" />
          </button>
        )}
      </div>
      {overflows && <QuestionNavigator {...props} onOpen={() => setSheet('browse')} />}
      <QuestionPickerSheet
        {...props}
        open={sheet !== null}
        startSelecting={sheet === 'select'}
        onClose={() => setSheet(null)}
      />
    </div>
  );
}
