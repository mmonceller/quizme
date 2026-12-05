import type { CSSProperties, ReactNode } from 'react';
import { mergeLayout } from '@shared/defaults';
import type { DisplaySettings, ItemLayout, StageWidth } from '@shared/types';
import { cn } from '@/lib/utils';

const STAGE_WIDTHS: Record<StageWidth, string> = {
  standard: 'max-w-4xl',
  wide: 'sm:w-[90%] sm:max-w-none',
  full: 'max-w-none',
};

const PREVIEW_WIDTHS: Record<StageWidth, string> = {
  standard: 'max-w-[62%]',
  wide: 'max-w-[90%]',
  full: 'max-w-full',
};

export function ItemPlacement({
  layout,
  display,
  fill = false,
  preview = false,
  children,
  className,
}: {
  layout?: Partial<ItemLayout>;
  display: DisplaySettings;
  fill?: boolean;
  preview?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const l = mergeLayout(layout);
  const free = l.x != null && l.y != null;
  const widths = preview ? PREVIEW_WIDTHS : STAGE_WIDTHS;

  if (free) {
    const boxStyle: CSSProperties = {
      left: `${l.x}%`,
      top: `${l.y}%`,
      transform: 'translate(-50%, -50%)',
      width: l.width != null ? `${l.width}%` : display.width === 'full' ? '100%' : display.width === 'wide' ? '90%' : undefined,
      maxWidth: l.width == null && display.width === 'standard' ? (preview ? '62%' : '56rem') : '100%',
    };
    return (
      <div className={cn('relative w-full', preview ? 'min-h-56' : 'min-h-[55vh] flex-1', className)}>
        <div className="absolute" style={boxStyle}>
          {children}
        </div>
      </div>
    );
  }

  const vJustify =
    l.alignY === 'top' ? 'justify-start' : l.alignY === 'bottom' ? 'justify-end' : fill ? 'sm:justify-start justify-center' : 'justify-center';
  const hJustify = l.alignX === 'left' ? 'justify-start' : l.alignX === 'right' ? 'justify-end' : 'justify-center';

  return (
    <div className={cn('flex w-full flex-col', preview ? 'min-h-56' : 'min-h-0 flex-1', vJustify, className)}>
      <div className={cn('flex w-full', hJustify, fill && !preview && 'sm:min-h-0 sm:flex-1')}>
        <div
          className={cn(
            'w-full',
            l.width == null && widths[display.width],
            fill && !preview && 'sm:flex sm:h-full sm:min-h-0 sm:flex-1 sm:flex-col',
          )}
          style={l.width != null ? { width: `${l.width}%`, maxWidth: '100%' } : undefined}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
