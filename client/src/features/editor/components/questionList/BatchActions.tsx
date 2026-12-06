import { Copy, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const iconBtn = 'rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30';

/** One short row: how many are selected, plus duplicate and delete. */
export function BatchActions({
  count,
  allChecked,
  onToggleAll,
  onDuplicate,
  onDelete,
}: {
  count: number;
  allChecked: boolean;
  onToggleAll: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={onToggleAll} className="px-1 text-xs text-slate-500 hover:text-slate-800">
        {allChecked ? 'Clear' : 'All'}
      </button>
      <span className="min-w-4 text-center text-xs tabular-nums text-slate-400">{count}</span>
      <button type="button" aria-label="Duplicate selected" title="Duplicate selected" disabled={count === 0} onClick={onDuplicate} className={iconBtn}>
        <Copy className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Delete selected"
        title="Delete selected"
        disabled={count === 0}
        onClick={onDelete}
        className={cn(iconBtn, 'hover:bg-rose-50 hover:text-rose-700')}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
