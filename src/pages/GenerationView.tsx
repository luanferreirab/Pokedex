import { useMemo, useState } from 'react';
import { IonButton, IonSpinner } from '@ionic/react';
import { useQuery } from '@tanstack/react-query';
import { getGeneration, getPokemon } from '../api/pokemon';
import { pokemonImage } from '../api/format';
import { mapWithLimit } from '../api/pokemon';
import type { PokemonCardData } from '../api/types';
import { PokemonGrid } from '../components/PokemonGrid';

const generations = [{ id: 1, label: 'I', name: 'Kanto' }, { id: 2, label: 'II', name: 'Johto' }, { id: 3, label: 'III', name: 'Hoenn' }, { id: 4, label: 'IV', name: 'Sinnoh' }, { id: 5, label: 'V', name: 'Unova' }, { id: 6, label: 'VI', name: 'Kalos' }, { id: 7, label: 'VII', name: 'Alola' }, { id: 8, label: 'VIII', name: 'Galar' }, { id: 9, label: 'IX', name: 'Paldea' }];
interface Props { favoriteIds: number[]; onOpen: (id: number) => void; onFavorite: (id: number) => void }
export function GenerationView({ favoriteIds, onOpen, onFavorite }: Props) {
  const [generation, setGeneration] = useState(1);
  const query = useQuery({ queryKey: ['generation', generation], queryFn: async ({ signal }) => { const response = await getGeneration(generation, signal); const items = await mapWithLimit(response.pokemon_species, 5, async (entry): Promise<PokemonCardData> => { const id = Number(entry.url.split('/').filter(Boolean).at(-1)); const pokemon = await getPokemon(id, signal); return { id, name: pokemon.name, image: pokemonImage(pokemon), types: pokemon.types.map((item) => item.type.name) }; }); return items.sort((a, b) => a.id - b.id); } });
  const selected = generations.find((item) => item.id === generation)!;
  const grid = useMemo(() => query.data ?? [], [query.data]);
  return <main className="page-shell"><div className="page-heading"><p className="eyebrow">MAPA DE REGIÕES</p><h1>Gerações</h1><p>Explore os registros por região.</p></div><div className="generation-strip">{generations.map((item) => <button key={item.id} className={item.id === generation ? 'generation-pill selected' : 'generation-pill'} onClick={() => setGeneration(item.id)}><strong>{item.label}</strong><span>{item.name}</span></button>)}</div><div className="section-caption"><span>REGIÃO {selected.name.toUpperCase()}</span><span>{grid.length} REGISTROS</span></div>{query.isPending ? <div className="state-panel"><IonSpinner /> Carregando geração…</div> : <PokemonGrid items={grid} loading={false} error={query.isError} favoriteIds={favoriteIds} onRetry={() => void query.refetch()} onOpen={onOpen} onFavorite={onFavorite} />}{query.isError && <IonButton onClick={() => void query.refetch()}>Tentar novamente</IonButton>}</main>;
}
