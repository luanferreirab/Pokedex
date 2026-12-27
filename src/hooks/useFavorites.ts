import { useCallback, useEffect, useState } from 'react';
import { Preferences } from '@capacitor/preferences';

const KEY = 'dex-favorites-v1';
export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { void Preferences.get({ key: KEY }).then(({ value }) => { if (value) { try { const ids: unknown = JSON.parse(value); if (Array.isArray(ids) && ids.every((id) => typeof id === 'number')) setFavorites(ids); } catch { setFavorites([]); } } setReady(true); }).catch(() => setReady(true)); }, []);
  const toggle = useCallback((id: number) => setFavorites((current) => {
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    void Preferences.set({ key: KEY, value: JSON.stringify(next) });
    return next;
  }), []);
  return { favorites, ready, toggle };
}
