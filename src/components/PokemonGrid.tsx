import { IonButton, IonIcon, IonSkeletonText, IonText } from '@ionic/react';
import { refreshOutline } from 'ionicons/icons';
import type { PokemonCardData } from '../api/types';
import { PokemonCard } from './PokemonCard';

interface Props { items: PokemonCardData[]; loading: boolean; error: boolean; favoriteIds: number[]; onRetry: () => void; onOpen: (id: number) => void; onFavorite: (id: number) => void; onLoadMore?: () => void; loadingMore?: boolean }
export function PokemonGrid({ items, loading, error, favoriteIds, onRetry, onOpen, onFavorite, onLoadMore, loadingMore = false }: Props) {
  if (loading) return <div className="pokemon-grid" aria-label="Carregando Pokémon">{Array.from({ length: 6 }, (_, index) => <div className="skeleton-card" key={index}><IonSkeletonText animated className="skeleton-art" /><IonSkeletonText animated style={{ width: '70%', height: 18 }} /><IonSkeletonText animated style={{ width: '45%', height: 14 }} /></div>)}</div>;
  if (error) return <div className="state-panel"><p>Não foi possível acessar a PokéAPI agora.</p><IonButton onClick={onRetry}><IonIcon icon={refreshOutline} slot="start" />Tentar novamente</IonButton></div>;
  if (items.length === 0) return <div className="state-panel"><IonText color="medium">Nenhum Pokémon encontrado com esses critérios.</IonText></div>;
  return <><div className="pokemon-grid">{items.map((pokemon) => <PokemonCard key={pokemon.id} pokemon={pokemon} favorite={favoriteIds.includes(pokemon.id)} onOpen={() => onOpen(pokemon.id)} onFavorite={() => onFavorite(pokemon.id)} />)}</div>{onLoadMore && <IonButton className="load-more" fill="outline" expand="block" onClick={onLoadMore} disabled={loadingMore}>{loadingMore ? 'Carregando…' : 'Carregar mais registros'}</IonButton>}</>;
}
