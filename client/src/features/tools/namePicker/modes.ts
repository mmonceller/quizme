export const NAME_MODES = [
  { id: 'wheel', label: 'Wheel', action: 'Spin' },
  { id: 'duck', label: 'Ducks', action: 'Start race' },
  { id: 'horse', label: 'Horses', action: 'Start race' },
  { id: 'car', label: 'Cars', action: 'Start race' },
  { id: 'marble', label: 'Marbles', action: 'Drop' },
] as const;

export type NameMode = (typeof NAME_MODES)[number]['id'];
export type RaceKind = 'duck' | 'horse' | 'car';

export function isNameMode(value: string): value is NameMode {
  return NAME_MODES.some((mode) => mode.id === value);
}
