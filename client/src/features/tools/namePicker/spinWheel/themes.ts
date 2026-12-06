export const WHEEL_THEMES = [
  {
    id: 'classic',
    label: 'Classic',
    colors: ['#2f427b', '#c2410c', '#0f766e', '#6d28d9', '#b45309', '#be123c', '#0369a1', '#3f6212', '#9f1239', '#4338ca', '#0e7490', '#9a3412'],
  },
  {
    id: 'carnival',
    label: 'Carnival',
    colors: ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#fb923c', '#ec4899', '#14b8a6'],
  },
  {
    id: 'ocean',
    label: 'Ocean',
    colors: ['#0c4a6e', '#0369a1', '#0891b2', '#0f766e', '#1d4ed8', '#155e75', '#0284c7', '#115e59'],
  },
  {
    id: 'sunset',
    label: 'Sunset',
    colors: ['#9f1239', '#e11d48', '#f97316', '#fbbf24', '#c026d3', '#ea580c', '#be185d', '#f59e0b'],
  },
  {
    id: 'meadow',
    label: 'Meadow',
    colors: ['#14532d', '#15803d', '#84cc16', '#0f766e', '#ca8a04', '#166534', '#65a30d', '#115e59'],
  },
  {
    id: 'berry',
    label: 'Berry',
    colors: ['#831843', '#be185d', '#a21caf', '#6d28d9', '#9d174d', '#7e22ce', '#db2777', '#4c1d95'],
  },
] as const;

export type WheelThemeId = (typeof WHEEL_THEMES)[number]['id'];

export function isWheelTheme(value: string): value is WheelThemeId {
  return WHEEL_THEMES.some((theme) => theme.id === value);
}

export function wheelTheme(id: WheelThemeId) {
  return WHEEL_THEMES.find((theme) => theme.id === id) ?? WHEEL_THEMES[0];
}

export function wheelColor(id: WheelThemeId, index: number) {
  const colors = wheelTheme(id).colors;
  return colors[index % colors.length];
}

/** Dark ink on light slices, white ink on dark ones. */
export function wheelInk(fill: string) {
  const hex = fill.replace('#', '');
  const value = Number.parseInt(hex, 16);
  const channel = (shift: number) => {
    const s = ((value >> shift) & 255) / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const light = 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
  return light > 0.42 ? '#1c1917' : '#ffffff';
}
