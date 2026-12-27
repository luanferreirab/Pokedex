import type { CSSProperties } from 'react';
import { typeColors } from '../theme/palette';
import { typeLabels } from '../theme/palette';

export function TypeBadge({ type }: { type: string }) {
  return <span className="type-badge" style={{ '--type-color': typeColors[type] ?? '#9AA7BD' } as CSSProperties}>{typeLabels[type] ?? type}</span>;
}
