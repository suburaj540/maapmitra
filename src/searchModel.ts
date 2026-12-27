import type { Unit } from './conversions.ts';

export type UnitPickerMode = 'from' | 'to' | 'results';

function normalize(text: string): string {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

/** Match names, codes, punctuation and currency symbols, including accented names. */
export function findUnits(units: Unit[], query: string, from: string, mode: UnitPickerMode): Unit[] {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  return units.filter(unit => {
    if (mode !== 'from' && unit.id === from) return false;
    const searchable = normalize([unit.label, unit.id, unit.symbol, unit.detail ?? '', ...(unit.aliases ?? [])].join(' '));
    return tokens.every(token => searchable.includes(token));
  });
}

/** Selecting the opposite unit as source swaps the pair rather than making both identical. */
export function chooseUnitPair(from: string, to: string, selected: string, mode: UnitPickerMode): {from:string;to:string} {
  if (mode === 'from') return {from:selected, to:selected===to?from:to};
  return {from, to:selected===from?to:selected};
}
