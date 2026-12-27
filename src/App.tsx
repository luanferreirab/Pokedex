import { useMemo, useState } from 'react';
import { IonButton, IonContent, IonIcon, IonInfiniteScroll, IonInfiniteScrollContent, IonPage } from '@ionic/react';
import { bookOutline, filterOutline, heartOutline, layersOutline, searchOutline } from 'ionicons/icons';
import { useQueries, useQuery } from '@tanstack/react-query';
import { getPokemon, getType, mapWithLimit } from './api/pokemon';
import { filterPokemon, type DexFilters } from './api/filter';
import { combineWeaknesses } from './api/weaknesses';
import type { PokemonCardData } from './api/types';
import { useDex } from './hooks/useDex';
import { useFavorites } from './hooks/useFavorites';
import { PokemonGrid } from './components/PokemonGrid';
import { FilterSheet } from './components/FilterSheet';
import { DetailView } from './pages/DetailView';
import { GenerationView } from './pages/GenerationView';
import { TypeBadge } from './components/TypeBadge';

type Tab = 'dex' | 'favorites' | 'generations';
const initialFilters: DexFilters = { types: [], weaknesses: [], range: [1, 1025], sort: 'number' };
export default function App() {
  const [tab, setTab] = useState<Tab>('dex');
  const [queryText, setQueryText] = useState('');
  const [filters, setFilters] = useState<DexFilters>(initialFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const dex = useDex();
  const { favorites, ready, toggle } = useFavorites();
  const allDex = useMemo(() => dex.data?.pages.flatMap((page) => page.items) ?? [], [dex.data]);
  const uniqueTypes = useMemo(() => [...new Set(allDex.flatMap((pokemon) => pokemon.types))], [allDex]);
  const typeQueries = useQueries({ queries: uniqueTypes.map((type) => ({ queryKey: ['type', type], queryFn: ({ signal }: { signal: AbortSignal }) => getType(type, signal), staleTime: Infinity })) });
  const typeMap = useMemo(() => new Map(uniqueTypes.map((type, index) => [type, typeQueries[index]?.data])), [uniqueTypes, typeQueries]);
  const weaknessById = useMemo(() => new Map(allDex.map((pokemon) => [pokemon.id, combineWeaknesses(pokemon.types.flatMap((type) => { const item = typeMap.get(type); return item ? [item] : []; }))])), [allDex, typeMap]);
  const searchQuery = useQuery({ queryKey: ['pokemon-search', queryText.trim().toLowerCase()], enabled: queryText.trim().length > 0, queryFn: async ({ signal }): Promise<PokemonCardData | null> => { try { const pokemon = await getPokemon(queryText.trim(), signal); return { id: pokemon.id, name: pokemon.name, image: pokemon.sprites.other?.['official-artwork']?.front_default ?? pokemon.sprites.front_default, types: pokemon.types.map((type) => type.type.name) }; } catch { return null; } } });
  const visible = useMemo(() => {
    const local = filterPokemon(allDex, queryText, filters, weaknessById);
    const exact = searchQuery.data;
    if (!queryText.trim() || !exact || local.some((pokemon) => pokemon.id === exact.id) || filters.weaknesses.length > 0) return local;
    if (exact.id < filters.range[0] || exact.id > filters.range[1] || (filters.types.length > 0 && !filters.types.some((type) => exact.types.includes(type)))) return local;
    return filterPokemon([...allDex, exact], queryText, filters, weaknessById);
  }, [allDex, filters, queryText, searchQuery.data, weaknessById]);
  const favoritesQuery = useQuery({ queryKey: ['favorites', favorites], enabled: tab === 'favorites' && ready, queryFn: async ({ signal }): Promise<PokemonCardData[]> => mapWithLimit(favorites, 5, async (id) => { const pokemon = await getPokemon(id, signal); return { id, name: pokemon.name, image: pokemon.sprites.other?.['official-artwork']?.front_default ?? pokemon.sprites.front_default, types: pokemon.types.map((type) => type.type.name) }; }) });
  const favoriteCards = favoritesQuery.data ?? [];
  const hasFilters = filters.types.length > 0 || filters.weaknesses.length > 0 || filters.range[0] !== 1 || filters.range[1] !== 1025;
  const fetchMore = () => { if (dex.hasNextPage && !dex.isFetchingNextPage) void dex.fetchNextPage(); };

  return <IonPage><IonContent fullscreen className="app-content">
    {detailId !== null ? <DetailView id={detailId} favorite={favorites.includes(detailId)} onBack={() => setDetailId(null)} onFavorite={() => toggle(detailId)} onOpenPokemon={setDetailId} /> : tab === 'generations' ? <GenerationView favoriteIds={favorites} onOpen={setDetailId} onFavorite={toggle} /> : tab === 'favorites' ? <main className="page-shell"><div className="page-heading"><p className="eyebrow">SUA COLEÇÃO</p><h1>Favoritos</h1><p>Seus registros guardados neste dispositivo.</p></div><PokemonGrid items={favoriteCards} loading={!ready || favoritesQuery.isPending} error={favoritesQuery.isError} favoriteIds={favorites} onRetry={() => void favoritesQuery.refetch()} onOpen={setDetailId} onFavorite={toggle} /></main> : <main className="page-shell dex-page"><header className="system-header"><div className="online-dot" /><span>SISTEMA ONLINE <i>•</i> DEX NACIONAL</span><span className="signal-bars" aria-label="Conexão ativa"><b /><b /><b /></span></header><div className="page-heading dex-heading"><p className="eyebrow">BANCO DE DADOS GLOBAL</p><h1>Pokédex</h1><p>Descubra todos os Pokémon registrados.</p></div><div className="search-row"><label className="search-box"><IonIcon icon={searchOutline} /><input value={queryText} onChange={(event) => setQueryText(event.target.value)} placeholder="Nome ou número…" aria-label="Buscar por nome ou número" /><kbd>/</kbd></label><IonButton className={`filter-trigger ${hasFilters ? 'has-filters' : ''}`} aria-label="Abrir filtros" onClick={() => setFilterOpen(true)}><IonIcon icon={filterOutline} />{hasFilters && <span className="filter-dot" />}</IonButton></div>{hasFilters && <div className="active-filters"><span>{visible.length} RESULTADOS</span>{filters.types.map((type) => <TypeBadge key={type} type={type} />)}{filters.weaknesses.map((type) => <span key={`weak-${type}`} className="weakness-filter">Fraco: {type}</span>)}</div>}<section className="dex-results" aria-live="polite"><PokemonGrid items={visible} loading={dex.isPending || (queryText.trim().length > 0 && searchQuery.isPending)} error={dex.isError} favoriteIds={favorites} onRetry={() => void dex.refetch()} onOpen={setDetailId} onFavorite={toggle} onLoadMore={!queryText.trim() && dex.hasNextPage ? fetchMore : undefined} loadingMore={dex.isFetchingNextPage} />{!queryText.trim() && dex.hasNextPage && !dex.isPending && !dex.isError && <IonInfiniteScroll onIonInfinite={async (event) => { await fetchMore(); await event.target.complete(); }}><IonInfiniteScrollContent loadingSpinner="crescent" loadingText="Carregando registros…" /></IonInfiniteScroll>}{!queryText.trim() && !dex.hasNextPage && allDex.length > 0 && <div className="end-marker">FIM DOS REGISTROS CARREGADOS</div>}</section></main>}
    <FilterSheet open={filterOpen} value={filters} onClose={() => setFilterOpen(false)} onApply={setFilters} />
  </IonContent>{detailId === null && <nav className="bottom-nav-toolbar" aria-label="Navegação principal"><div className="bottom-nav">{([{ id: 'dex', label: 'DEX', icon: bookOutline }, { id: 'favorites', label: 'FAVORITOS', icon: heartOutline }, { id: 'generations', label: 'GERAÇÕES', icon: layersOutline }] as const).map((item) => <button key={item.id} className={tab === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setTab(item.id)} aria-current={tab === item.id ? 'page' : undefined}><IonIcon icon={item.icon} /><span>{item.label}</span></button>)}</div></nav>}</IonPage>;
}
