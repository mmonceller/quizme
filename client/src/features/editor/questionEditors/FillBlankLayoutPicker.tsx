import type { FillBlankColumns, FillBlankQuestion, FillBlankQuestionSide } from '@shared/types';
import { Field, Segmented, Textarea } from '@/components/ui';
import type { TypeEditorProps } from './types';

export function FillBlankLayoutPicker({ q, onChange }: TypeEditorProps<FillBlankQuestion>) {
  const columns: FillBlankColumns = q.columns === 'two' ? 'two' : 'one';
  const side: FillBlankQuestionSide = q.questionSide === 'right' ? 'right' : 'left';

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1.5 text-[13px] font-medium text-slate-700">Layout</div>
        <Segmented
          value={columns}
          onChange={(next) => onChange({ columns: next })}
          options={[
            { value: 'one', label: 'One column' },
            { value: 'two', label: 'Two columns' },
          ]}
        />
      </div>
      {columns === 'two' && (
        <>
          <div>
            <div className="mb-1.5 text-[13px] font-medium text-slate-700">Question on</div>
            <Segmented
              value={side}
              onChange={(questionSide) => onChange({ questionSide })}
              options={[
                { value: 'left', label: 'Left' },
                { value: 'right', label: 'Right' },
              ]}
            />
            <p className="mt-1.5 text-xs text-slate-500">
              The image and other text sit on the opposite side.
            </p>
          </div>
          <Field label="Other text" hint="Shown beside the blanks, with the question image if you added one.">
            <Textarea
              value={q.sideText ?? ''}
              onChange={(e) => onChange({ sideText: e.target.value })}
              placeholder="Extra context, a caption, or a short passage…"
              className="min-h-[88px] whitespace-pre-wrap text-sm"
            />
          </Field>
        </>
      )}
    </div>
  );
}
