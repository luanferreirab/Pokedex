import { useState } from 'react';
import { IonButton, IonIcon, IonSegment, IonSegmentButton, IonSpinner } from '@ionic/react';
import { arrowBack, heart, heartOutline } from 'ionicons/icons';
import { useQuery } from '@tanstack/react-query';
import { getEvolutionChain } from '../api/pokemon';
import { growthLabel, localizedFlavor, localizedGenus, toKilograms, toMeters } from '../api/format';
import type { ChainLink, Pokemon } from '../api/types';
import { usePokemonDetail } from '../hooks/useDex';
import { TypeBadge } from '../components/TypeBadge';
import { typeColors } from '../theme/palette';
import type { CSSProperties } from 'react';

interface Props { id: number; favorite: boolean; onBack: () => void; onFavorite: () => void; onOpenPokemon: (id: number) => void }
type DetailTab = 'about' | 'stats' | 'evolution';
function flattenChain(link: ChainLink): Array<{ link: ChainLink; condition: string }> {
  const result: Array<{ link: ChainLink; condition: string }> = [{ link, condition: 'Início' }];
  for (const next of link.evolves_to) {
    const detail = next.evolution_details[0];
    const condition = detail?.min_level ? `Nível ${detail.min_level}` : detail?.item?.name ? `Usar ${detail.item.name}` : detail?.trigger.name === 'trade' ? 'Troca' : detail?.time_of_day ? `Durante ${detail.time_of_day}` : detail?.trigger.name === 'level-up' ? 'Subir de nível' : 'Condição especial';
    result.push(...flattenChain(next).map((entry, index) => index === 0 ? { ...entry, condition } : entry));
  }
  return result;
}
function StatBars({ pokemon }: { pokemon: Pokemon }) {
  const total = pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
  return <div className="stats-panel">{pokemon.stats.map((stat) => <div className="stat-line" key={stat.stat.name}><div className="stat-label"><span>{stat.stat.name.replace('special-', 'Sp. ').replace('attack', 'ATQ').replace('defense', 'DEF').replace('hp', 'HP').replace('speed', 'VEL')}</span><strong>{stat.base_stat}</strong></div><div className="stat-segments" aria-label={`${stat.base_stat} pontos`}>{Array.from({ length: 15 }, (_, index) => <span key={index} className={index < Math.round(stat.base_stat / 15) ? 'filled' : ''} />)}</div></div>)}<div className="stat-total"><span>TOTAL</span><strong>{total}</strong></div></div>;
}
export function DetailView({ id, favorite, onBack, onFavorite, onOpenPokemon }: Props) {
  const [tab, setTab] = useState<DetailTab>('about');
  const detail = usePokemonDetail(id);
  const chain = useQuery({ queryKey: ['evolution-chain', detail.data?.chainId], enabled: detail.data !== undefined, queryFn: ({ signal }) => getEvolutionChain(detail.data!.chainId, signal) });
  if (detail.isPending) return <main className="detail-page detail-loading"><IonSpinner name="crescent" /><span>Sincronizando registro…</span></main>;
  if (detail.isError || !detail.data) return <main className="detail-page"><IonButton fill="clear" onClick={onBack}><IonIcon icon={arrowBack} /> Voltar à Dex</IonButton><div className="state-panel">Registro indisponível.<IonButton onClick={() => void detail.refetch()}>Tentar novamente</IonButton></div></main>;
  const { pokemon, species } = detail.data;
  const image = pokemon.sprites.other?.['official-artwork']?.front_default ?? pokemon.sprites.front_default;
  const primaryType = pokemon.types.find(({ slot }) => slot === 1)?.type.name ?? pokemon.types[0]?.type.name ?? '';
  const primaryAbility = [...pokemon.abilities].filter((ability) => !ability.is_hidden).sort((a, b) => a.slot - b.slot)[0];
  const auraType = primaryType === 'fire' ? 'fire' : primaryType === 'water' ? 'water' : primaryType === 'electric' ? 'electric' : primaryType === 'grass' ? 'grass' : 'pulse';
  const abilities = pokemon.abilities.map((ability) => ability.ability.name.replaceAll('-', ' ')).join(', ');
  return <main className="detail-page"><header className="detail-header"><IonButton fill="clear" className="back-button" aria-label="Voltar" onClick={onBack}><IonIcon icon={arrowBack} /></IonButton><span className="detail-header-spacer" /><IonButton fill="clear" className="back-button" aria-label={favorite ? 'Remover favorito' : 'Favoritar'} onClick={onFavorite}><IonIcon icon={favorite ? heart : heartOutline} /></IonButton></header>
    <section className={`hero-detail aura-${auraType}`} style={{ '--hero-accent': typeColors[primaryType] ?? '#35E8FF' } as CSSProperties}>{primaryAbility && <><div className="ability-aura" aria-hidden="true" /><span className="ability-backdrop" aria-hidden="true">{primaryAbility.ability.name.replaceAll('-', ' ')}</span></>}<div className="hero-profile">{image ? <img className="detail-art" src={image} alt={pokemon.name} /> : <span className="image-fallback">Imagem indisponível</span>}<div className="hero-copy"><span className="detail-index">#{String(pokemon.id).padStart(3, '0')}</span><h1>{pokemon.name}</h1><div className="type-row">{pokemon.types.map(({ type }) => <TypeBadge key={type.name} type={type.name} />)}</div></div></div><span className="hero-genus">{localizedGenus(species)}</span><div className="hero-dots" aria-hidden="true" /></section>
    <IonSegment value={tab} onIonChange={(event) => setTab(event.detail.value as DetailTab)} className="detail-tabs"><IonSegmentButton value="about">Sobre</IonSegmentButton><IonSegmentButton value="stats">Atributos</IonSegmentButton><IonSegmentButton value="evolution">Evolução</IonSegmentButton></IonSegment>
    {tab === 'about' && <section className="detail-section"><p className="description">{localizedFlavor(species)}</p><div className="metric-grid"><div><span>ALTURA</span><strong>{toMeters(pokemon.height)}</strong></div><div><span>PESO</span><strong>{toKilograms(pokemon.weight)}</strong></div><div><span>CAPTURA</span><strong>{species.capture_rate}%</strong></div></div><div className="info-row"><span>Espécie</span><strong>{localizedGenus(species)}</strong></div><div className="info-row"><span>Habilidades</span><strong className="capitalize">{abilities || '—'}</strong></div><div className="info-row"><span>Ganho de EV</span><strong>{pokemon.stats.filter((stat) => stat.effort > 0).map((stat) => `${stat.stat.name} +${stat.effort}`).join(', ') || '—'}</strong></div><div className="info-row"><span>Crescimento</span><strong className="capitalize">{growthLabel(species.growth_rate.name)}</strong></div></section>}
    {tab === 'stats' && <section className="detail-section"><StatBars pokemon={pokemon} /></section>}
    {tab === 'evolution' && <section className="detail-section">{chain.isPending ? <div className="state-panel"><IonSpinner /></div> : chain.isError || !chain.data ? <div className="state-panel">Cadeia evolutiva indisponível.<IonButton onClick={() => void chain.refetch()}>Tentar novamente</IonButton></div> : <div className="evolution-list">{flattenChain(chain.data.chain).map(({ link, condition }, index) => { const speciesId = Number(link.species.url.split('/').filter(Boolean).at(-1)); return <div className="evolution-item" key={`${link.species.name}-${index}`}><button className="evolution-pokemon" onClick={() => onOpenPokemon(speciesId)}><img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${speciesId}.png`} alt="" loading="lazy" /><span>{link.species.name}</span></button><span className="evolution-condition">{condition}</span></div>; })}</div>}</section>}
  </main>;
}
