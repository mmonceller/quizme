import { useState } from 'react';
import type { Theme } from '@shared/types';
import { BACKGROUND_GRADIENTS, BACKGROUND_PALETTE } from '@shared/themes';
import { Segmented } from '@/components/ui';
import { cn } from '@/lib/utils';
import { ImageUpload } from '../components/ImageUpload';

type BgTab = 'color' | 'gradient' | 'image';

function initialTab(theme: Theme): BgTab {
  if (theme.backgroundImage) return 'image';
  if (theme.background.includes('gradient')) return 'gradient';
  return 'color';
}

export function BackgroundPicker({
  theme,
  onChange,
}: {
  theme: Theme;
  onChange: (patch: Partial<Theme>) => void;
}) {
  const [bgTab, setBgTab] = useState<BgTab>(() => initialTab(theme));

  return (
    <div>
      <Segmented
        value={bgTab}
        onChange={setBgTab}
        options={[
          { value: 'color', label: 'Color' },
          { value: 'gradient', label: 'Gradient' },
          { value: 'image', label: 'Image' },
        ]}
        className="mb-4"
      />
      {bgTab === 'color' && (
        <div>
          <div className="grid grid-cols-10 gap-1.5">
            {BACKGROUND_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ background: c, backgroundImage: null })}
                style={{ background: c }}
                className={cn(
                  'aspect-square rounded-md border border-slate-200 transition-transform hover:scale-105',
                  !theme.backgroundImage && theme.background === c && 'ring-2 ring-brand-600 ring-offset-2',
                )}
                aria-label={c}
              />
            ))}
          </div>
          <label className="mt-4 flex w-fit cursor-pointer items-center gap-3 text-[13px] font-medium text-slate-700">
            <input
              type="color"
              value={theme.background.startsWith('#') ? theme.background : '#ffffff'}
              onChange={(e) => onChange({ background: e.target.value, backgroundImage: null })}
              className="h-9 w-12 cursor-pointer rounded-md border border-slate-200"
            />
            Custom color
          </label>
        </div>
      )}
      {bgTab === 'gradient' && (
        <div className="grid grid-cols-5 gap-2">
          {BACKGROUND_GRADIENTS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onChange({ background: g, backgroundImage: null })}
              style={{ background: g }}
              className={cn(
                'aspect-video rounded-md transition-transform hover:scale-105',
                !theme.backgroundImage && theme.background === g && 'ring-2 ring-brand-600 ring-offset-2',
              )}
              aria-label="Gradient"
            />
          ))}
        </div>
      )}
      {bgTab === 'image' && (
        <div className="space-y-4">
          <ImageUpload value={theme.backgroundImage} onChange={(backgroundImage) => onChange({ backgroundImage })} label="Upload background image" />
          {theme.backgroundImage && (
            <label className="block">
              <span className="mb-1 block text-[13px] font-medium text-slate-700">Darken image ({Math.round(theme.overlay * 100)}%)</span>
              <span className="mb-2 block text-xs text-slate-500">Makes text easier to read on busy pictures.</span>
              <input type="range" min={0} max={0.85} step={0.05} value={theme.overlay} onChange={(e) => onChange({ overlay: Number(e.target.value) })} className="w-full accent-brand-600" />
            </label>
          )}
        </div>
      )}
    </div>
  );
}
