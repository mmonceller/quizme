/** Slice and racer colors. Dark enough for white labels. */
export const PICK_COLORS = [
  '#2f427b',
  '#c2410c',
  '#0f766e',
  '#6d28d9',
  '#b45309',
  '#be123c',
  '#0369a1',
  '#3f6212',
  '#9f1239',
  '#4338ca',
  '#0e7490',
  '#9a3412',
];

export const colorFor = (index: number) => PICK_COLORS[index % PICK_COLORS.length];

/** Bright coats for the cartoon racers. */
export const BRIGHT_COLORS = ['#f6c445', '#f08a24', '#e5484d', '#3b82f6', '#3dab5a', '#8b5cf6', '#ec4899', '#14b8a6'];

export const brightColor = (index: number) => BRIGHT_COLORS[index % BRIGHT_COLORS.length];

export const HORSE_COATS = ['#8b5a2b', '#c4a574', '#4a3728', '#e7e5e4', '#a16207', '#7c2d12'];

export const horseCoat = (index: number) => HORSE_COATS[index % HORSE_COATS.length];
