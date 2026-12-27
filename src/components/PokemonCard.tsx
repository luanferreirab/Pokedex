import type { CSSProperties } from 'react';
import { IonButton, IonIcon } from '@ionic/react';
import { heart, heartOutline } from 'ionicons/icons';
import type { PokemonCardData } from '../api/types';
import { typeColors } from '../theme/palette';
import { TypeBadge } from './TypeBadge';

interface Props { pokemon: PokemonCardData; favorite: boolean; onOpen: () => void; onFavorite: () => void }
export function PokemonCard({ pokemon, favorite, onOpen, onFavorite }: Props) {
  const accent = typeColors[pokemon.types[0] ?? ''] ?? '#35E8FF';
  return <article className="pokemon-card" style={{ '--card-accent': accent } as CSSProperties} onClick={onOpen} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onOpen(); }} role="button" tabIndex={0} aria-label={`Abrir ${pokemon.name}`}>
    <div className="card-top"><span className="dex-number">#{String(pokemon.id).padStart(3, '0')}</span><IonButton className="favorite-button" fill="clear" aria-label={favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'} onClick={(event) => { event.stopPropagation(); onFavorite(); }}><IonIcon icon={favorite ? heart : heartOutline} color={favorite ? 'danger' : undefined} /></IonButton></div>
    <div className="hex-frame card-art">{pokemon.image ? <img src={pokemon.image} alt={pokemon.name} loading="lazy" decoding="async" /> : <span className="image-fallback" aria-label="Imagem indisponível">?</span>}</div>
    <h2>{pokemon.name}</h2><div className="type-row">{pokemon.types.map((type) => <TypeBadge key={type} type={type} />)}</div>
  </article>;
}
