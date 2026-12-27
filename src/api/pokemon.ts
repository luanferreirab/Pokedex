import type { EvolutionChain, GenerationResponse, Pokemon, PokemonListResponse, PokemonSpecies, TypeResponse } from './types';

const BASE = 'https://pokeapi.co/api/v2';
async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${BASE}${path}`, { signal });
  if (!response.ok) throw new Error(`Falha ao carregar dados (${response.status}).`);
  return response.json() as Promise<T>;
}
export const getPokemonPage = (offset: number, limit = 24, signal?: AbortSignal): Promise<PokemonListResponse> => request(`/pokemon?limit=${limit}&offset=${offset}`, signal);
export const getPokemon = (idOrName: number | string, signal?: AbortSignal): Promise<Pokemon> => request(`/pokemon/${encodeURIComponent(String(idOrName).toLowerCase())}`, signal);
export const getSpecies = (id: number, signal?: AbortSignal): Promise<PokemonSpecies> => request(`/pokemon-species/${id}`, signal);
export const getEvolutionChain = (id: number, signal?: AbortSignal): Promise<EvolutionChain> => request(`/evolution-chain/${id}`, signal);
export const getType = (type: string, signal?: AbortSignal): Promise<TypeResponse> => request(`/type/${type}`, signal);
export const getGeneration = (id: number, signal?: AbortSignal): Promise<GenerationResponse> => request(`/generation/${id}`, signal);

export async function mapWithLimit<T, R>(items: T[], limit: number, map: (item: T) => Promise<R>): Promise<R[]> {
  const output: R[] = new Array(items.length);
  let cursor = 0;
  async function worker(): Promise<void> {
    while (cursor < items.length) {
      const index = cursor++;
      output[index] = await map(items[index]!);
    }
  }
  await Promise.all(Array.from({ length: Math.min(Math.max(1, limit), items.length) }, () => worker()));
  return output;
}
