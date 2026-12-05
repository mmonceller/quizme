import type { QuestionImageFit } from '@shared/types';
import { questionImageFit } from '@shared/questionImage';
import { Segmented } from '@/components/ui';

const OPTIONS: { value: QuestionImageFit; label: string }[] = [
  { value: 'original', label: 'Original' },
  { value: 'fit', label: 'Fit' },
  { value: 'fill', label: 'Fill' },
];

const HINTS: Record<QuestionImageFit, string> = {
  original: 'Keeps the uploaded size, with a height cap.',
  fit: 'Scales the image to the column without cropping. Use this when the picture is too large.',
  fill: 'Enlarges the image to cover the column. Use this when the picture is too small. Edges may be cropped.',
};

export function QuestionImageFitPicker({
  value,
  onChange,
}: {
  value: QuestionImageFit | undefined;
  onChange: (fit: QuestionImageFit) => void;
}) {
  const fit = questionImageFit(value);
  return (
    <div>
      <div className="mb-1.5 text-[13px] font-medium text-slate-700">Image size</div>
      <Segmented value={fit} onChange={onChange} options={OPTIONS} />
      <p className="mt-1.5 text-xs text-slate-500">{HINTS[fit]}</p>
    </div>
  );
}