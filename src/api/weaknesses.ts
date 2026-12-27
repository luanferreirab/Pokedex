import type { TypeResponse } from './types';

export function combineWeaknesses(typeData: TypeResponse[]): string[] {
  const multipliers = new Map<string, number>();
  for (const type of typeData) {
    for (const item of type.damage_relations.double_damage_from) multipliers.set(item.name, (multipliers.get(item.name) ?? 1) * 2);
    for (const item of type.damage_relations.half_damage_from) multipliers.set(item.name, (multipliers.get(item.name) ?? 1) * 0.5);
    for (const item of type.damage_relations.no_damage_from) multipliers.set(item.name, 0);
  }
  return [...multipliers].filter(([, multiplier]) => multiplier > 1).map(([name]) => name);
}
