import type { PokemonCardData } from './types';

export interface DexFilters { types: string[]; weaknesses: string[]; range: [number, number]; sort: 'number' | 'name' }
export function filterPokemon(items: PokemonCardData[], query: string, filters: DexFilters, weaknessById: Map<number, string[]>): PokemonCardData[] {
  const needle = query.trim().toLocaleLowerCase('pt-BR');
  return items.filter((pokemon) => {
    const matchesQuery = !needle || pokemon.name.includes(needle) || String(pokemon.id).includes(needle);
    const matchesRange = pokemon.id >= filters.range[0] && pokemon.id <= filters.range[1];
    const matchesType = filters.types.length === 0 || filters.types.some((type) => pokemon.types.includes(type));
    const weak = weaknessById.get(pokemon.id) ?? [];
    const matchesWeakness = filters.weaknesses.length === 0 || filters.weaknesses.every((type) => weak.includes(type));
    return matchesQuery && matchesRange && matchesType && matchesWeakness;
  }).sort((a, b) => filters.sort === 'name' ? a.name.localeCompare(b.name, 'pt-BR') : a.id - b.id);
}
