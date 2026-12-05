import type { QuestionType } from '@shared/types';
import { Modal } from '@/components/ui';
import { INFO_CARD_TYPE, QUESTION_GROUPS, QUESTION_TYPES } from './questionTypes';

export function AddQuestionModal({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (type: QuestionType) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Add to the quiz" description="Choose a question type, or insert an info card between questions." size="lg">
      <div className="space-y-5">
        {QUESTION_GROUPS.map(({ group, label }) => (
          <section key={group}>
            <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {label}
              {group === 'puzzle' && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold tracking-normal text-brand-700 normal-case">New</span>
              )}
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {QUESTION_TYPES.filter((t) => t.group === group).map((t) => (
                <button
                  key={t.type}
                  type="button"
                  onClick={() => {
                    onPick(t.type);
                    onClose();
                  }}
                  className="group flex items-center gap-3.5 rounded-lg border border-slate-200 p-3.5 text-left transition-colors hover:border-brand-600 hover:bg-brand-50/40"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 group-hover:border-brand-200 group-hover:text-brand-700">
                    <t.icon className="h-4.5 w-4.5" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-slate-900">{t.label}</span>
                    <span className="block text-[13px] text-slate-500">{t.description}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
        <section>
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">Between questions</h3>
          <button
            type="button"
            onClick={() => {
              onPick(INFO_CARD_TYPE.type);
              onClose();
            }}
            className="group flex w-full items-center gap-3.5 rounded-lg border border-dashed border-slate-300 p-3.5 text-left transition-colors hover:border-brand-600 hover:bg-brand-50/40"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 group-hover:border-brand-200 group-hover:text-brand-700">
              <INFO_CARD_TYPE.icon className="h-4.5 w-4.5" />
            </span>
            <span>
              <span className="block text-sm font-medium text-slate-900">{INFO_CARD_TYPE.label}</span>
              <span className="block text-[13px] text-slate-500">{INFO_CARD_TYPE.description}</span>
            </span>
          </button>
        </section>
      </div>
    </Modal>
  );
}
