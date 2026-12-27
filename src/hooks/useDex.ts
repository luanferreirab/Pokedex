import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { getPokemon, getPokemonPage, getSpecies, mapWithLimit } from '../api/pokemon';
import type { PokemonCardData } from '../api/types';
import { pokemonImage } from '../api/format';

export function useDex() {
  return useInfiniteQuery({
    queryKey: ['dex'], initialPageParam: 0,
    queryFn: async ({ pageParam, signal }): Promise<{ items: PokemonCardData[]; next: number | null }> => {
      const page = await getPokemonPage(pageParam, 24, signal);
      const items = await mapWithLimit(page.results, 5, async (entry) => {
        const id = Number(entry.url.split('/').filter(Boolean).at(-1));
        const pokemon = await getPokemon(id, signal);
        return { id: pokemon.id, name: pokemon.name, image: pokemonImage(pokemon), types: pokemon.types.map((type) => type.type.name) };
      });
      return { items, next: page.next ? pageParam + page.results.length : null };
    }, getNextPageParam: (lastPage) => lastPage.next,
  });
}

export function usePokemonDetail(id: number | null) {
  return useQuery({
    queryKey: ['pokemon-detail', id], enabled: id !== null,
    queryFn: async ({ signal }) => {
      if (id === null) throw new Error('Pokémon inválido.');
      const pokemon = await getPokemon(id, signal);
      const species = await getSpecies(id, signal);
      const chainId = Number(species.evolution_chain.url.split('/').filter(Boolean).at(-1));
      return { pokemon, species, chainId };
    },
  });
}
