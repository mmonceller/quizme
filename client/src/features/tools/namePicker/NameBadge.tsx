import { cn } from '@/lib/utils';

/** Small name plate that travels with a racer and stays off its body. */
export function NameBadge({ name, won, present, className }: { name: string; won: boolean; present: boolean; className?: string }) {
  return (
    <span
      data-race-name="1"
      title={name}
      className={cn(
        'pointer-events-none z-20 mb-[10%] mr-1 max-w-[5.5rem] shrink-0 truncate rounded-md border-2 border-slate-900 px-1 py-px text-center font-bold leading-none text-slate-900 shadow-[2px_2px_0_#1c1917]',
        won ? 'bg-amber-200' : 'bg-white',
        present ? 'text-xs' : 'text-[10px]',
        className,
      )}
    >
      {name}
    </span>
  );
}
