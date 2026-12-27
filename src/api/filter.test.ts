import { describe, expect, it } from 'vitest';
import { filterPokemon, type DexFilters } from './filter';
import type { PokemonCardData } from './types';

const items: PokemonCardData[] = [{ id: 1, name: 'bulbasaur', image: null, types: ['grass', 'poison'] }, { id: 4, name: 'charmander', image: null, types: ['fire'] }, { id: 7, name: 'squirtle', image: null, types: ['water'] }];
const defaults: DexFilters = { types: [], weaknesses: [], range: [1, 1025], sort: 'number' };
describe('filtros da Dex', () => {
  it('busca por nome ou número e ordena por nome', () => expect(filterPokemon(items, '4', { ...defaults, sort: 'name' }, new Map()).map((item) => item.name)).toEqual(['charmander']));
  it('combina tipo e intervalo', () => expect(filterPokemon(items, '', { ...defaults, types: ['water'], range: [1, 6] }, new Map())).toEqual([]));
  it('filtra pela fraqueza selecionada', () => expect(filterPokemon(items, '', { ...defaults, weaknesses: ['fire'] }, new Map([[1, ['fire']], [4, ['water']]]))).toEqual([items[0]]));
});
