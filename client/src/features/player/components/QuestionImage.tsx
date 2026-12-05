import type { QuestionImageFit } from '@shared/types';
import { questionImageFit } from '@shared/questionImage';
import { mediaUrl } from '@/api/config';
import { cn } from '@/lib/utils';

/** Renders a question image at original size, fitted to the column, or filling it. */
export function QuestionImage({
  src,
  fit,
  layout = 'stack',
  className,
}: {
  src: string;
  fit?: QuestionImageFit;
  /** `column` stretches with a two-column side panel; `stack` sits above the answers. */
  layout?: 'stack' | 'column';
  className?: string;
}) {
  const mode = questionImageFit(fit);
  const column = layout === 'column';
  const url = mediaUrl(src);

  if (mode === 'fill') {
    return (
      <div
        className={cn(
          'overflow-hidden rounded-2xl shadow-md',
          column ? 'h-auto max-h-[38vh] w-full sm:h-full sm:max-h-none sm:min-h-0' : 'h-[min(52vh,56cqi)] w-full',
          className,
        )}
      >
        <img src={url} alt="" className="h-full w-full object-cover" />
      </div>
    );
  }

  if (mode === 'fit') {
    return (
      <div
        className={cn(
          'flex items-center justify-center',
          column ? 'h-auto max-h-[38vh] w-full sm:h-full sm:max-h-none sm:min-h-0' : 'w-full',
          className,
        )}
      >
        <img
          src={url}
          alt=""
          className={cn(
            'rounded-2xl object-contain shadow-md',
            column ? 'max-h-full max-w-full' : 'max-h-[min(70vh,72cqi)] w-full',
          )}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center',
        column ? 'h-auto max-h-[38vh] w-full sm:h-full sm:max-h-none sm:min-h-0' : 'w-full justify-center',
        className,
      )}
    >
      <img
        src={url}
        alt=""
        className={cn('rounded-2xl object-contain shadow-md', column ? 'max-h-full max-w-full' : 'max-h-[40vh]')}
      />
    </div>
  );
}
