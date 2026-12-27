import type { Pokemon, PokemonSpecies } from './types';

export const toMeters = (decimeters: number): string => `${(decimeters / 10).toFixed(1)} m`;
export const toKilograms = (hectograms: number): string => `${(hectograms / 10).toFixed(1)} kg`;
export const pokemonImage = (pokemon: Pokemon): string | null => pokemon.sprites.other?.['official-artwork']?.front_default ?? pokemon.sprites.front_default;
export function localizedFlavor(species: PokemonSpecies): string {
  const entry = species.flavor_text_entries.find((item) => item.language.name === 'pt-br') ?? species.flavor_text_entries.find((item) => item.language.name === 'en');
  return entry?.flavor_text.replace(/[\f\n]/g, ' ') ?? 'Nenhum registro encontrado para este Pokémon.';
}
export function localizedGenus(species: PokemonSpecies): string {
  return species.genera.find((item) => item.language.name === 'pt-br')?.genus ?? species.genera.find((item) => item.language.name === 'en')?.genus ?? 'Pokémon';
}
export function growthLabel(name: string): string { return name.replaceAll('-', ' '); }
