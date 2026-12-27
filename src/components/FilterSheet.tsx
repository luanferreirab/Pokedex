import { useEffect, useState } from 'react';
import { IonButton, IonChip, IonContent, IonHeader, IonModal, IonRange, IonTitle, IonToolbar } from '@ionic/react';
import type { DexFilters } from '../api/filter';
import { typeLabels, typeOrder } from '../theme/palette';

interface Props { open: boolean; value: DexFilters; onClose: () => void; onApply: (filters: DexFilters) => void }
export function FilterSheet({ open, value, onClose, onApply }: Props) {
  const [draft, setDraft] = useState(value);
  useEffect(() => { if (open) setDraft(value); }, [open, value]);
  function toggle(key: 'types' | 'weaknesses', type: string) { setDraft((current) => ({ ...current, [key]: current[key].includes(type) ? current[key].filter((item) => item !== type) : [...current[key], type] })); }
  const clear = () => setDraft({ types: [], weaknesses: [], range: [1, 1025], sort: 'number' });
  return <IonModal isOpen={open} onDidDismiss={onClose} breakpoints={[0, 0.82, 0.96]} initialBreakpoint={0.82} handleBehavior="cycle" className="filter-modal" aria-label="Filtros da Pokédex">
    <IonHeader><IonToolbar><IonTitle>Filtros</IonTitle><IonButton slot="end" fill="clear" onClick={clear}>Limpar</IonButton></IonToolbar></IonHeader>
    <IonContent className="filter-content"><section><h3>Ordenar por</h3><div className="sort-row">{(['number', 'name'] as const).map((sort) => <IonButton key={sort} fill={draft.sort === sort ? 'solid' : 'outline'} onClick={() => setDraft({ ...draft, sort })}>{sort === 'number' ? 'Número' : 'Nome'}</IonButton>)}</div></section>
      <section><h3>Intervalo de números <span>#{draft.range[0]} — #{draft.range[1]}</span></h3><IonRange dualKnobs min={1} max={1025} step={1} pin snaps value={{ lower: draft.range[0], upper: draft.range[1] }} onIonChange={(event) => { const v = event.detail.value; if (typeof v !== 'number') setDraft({ ...draft, range: [v.lower, v.upper] }); }} aria-label="Intervalo de números" /></section>
      <section><h3>Tipos</h3><div className="chip-cloud">{typeOrder.map((type) => <IonChip key={type} outline={!draft.types.includes(type)} color="primary" onClick={() => toggle('types', type)}>{typeLabels[type] ?? type}</IonChip>)}</div></section>
      <section><h3>Fraquezas</h3><div className="chip-cloud">{typeOrder.map((type) => <IonChip key={type} outline={!draft.weaknesses.includes(type)} color="primary" onClick={() => toggle('weaknesses', type)}>{typeLabels[type] ?? type}</IonChip>)}</div></section>
      <IonButton expand="block" className="apply-filter" onClick={() => { onApply(draft); onClose(); }}>Aplicar filtros</IonButton>
    </IonContent>
  </IonModal>;
}
