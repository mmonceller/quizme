import type { InfoQuestion } from '@shared/types';
import { Field, Textarea } from '@/components/ui';
import type { TypeEditorProps } from './types';

export function InfoCardEditor({ q, onChange }: TypeEditorProps<InfoQuestion>) {
  return (
    <Field label="Body" hint="Line breaks are kept. Use this for instructions, a section intro, or extra context.">
      <Textarea
        value={q.body}
        onChange={(e) => onChange({ body: e.target.value })}
        placeholder="Anything you want people to read before the next questions…"
        className="min-h-[160px] whitespace-pre-wrap text-[15px]"
      />
    </Field>
  );
}
