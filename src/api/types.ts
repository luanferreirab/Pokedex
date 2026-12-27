export interface NamedResource { name: string; url: string }
export interface PokemonListItem { name: string; url: string }
export interface PokemonListResponse { count: number; next: string | null; results: PokemonListItem[] }
export interface PokemonTypeSlot { slot: number; type: NamedResource }
export interface PokemonStat { base_stat: number; effort: number; stat: NamedResource }
export interface PokemonAbility { ability: NamedResource; is_hidden: boolean; slot: number }
export interface Pokemon {
  id: number; name: string; height: number; weight: number; types: PokemonTypeSlot[]; stats: PokemonStat[]; abilities: PokemonAbility[];
  sprites: { other?: { 'official-artwork'?: { front_default: string | null } }; front_default: string | null };
  species: NamedResource; base_experience: number | null;
}
export interface FlavorText { flavor_text: string; language: NamedResource }
export interface PokemonSpecies {
  flavor_text_entries: FlavorText[]; capture_rate: number; growth_rate: NamedResource; genera: Array<{ genus: string; language: NamedResource }>;
  evolution_chain: { url: string }; habitat: NamedResource | null;
}
export interface EvolutionDetail { min_level: number | null; trigger: NamedResource; item: NamedResource | null; held_item: NamedResource | null; time_of_day: string; min_happiness: number | null; location: NamedResource | null }
export interface ChainLink { species: NamedResource; evolves_to: ChainLink[]; evolution_details: EvolutionDetail[] }
export interface EvolutionChain { chain: ChainLink }
export interface TypeResponse { damage_relations: { double_damage_from: NamedResource[]; half_damage_from: NamedResource[]; no_damage_from: NamedResource[] } }
export interface GenerationResponse { id: number; name: string; pokemon_species: NamedResource[] }
export interface PokemonCardData { id: number; name: string; image: string | null; types: string[] }
