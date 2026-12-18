import { useEffect, useState } from 'react';
import { FALLBACK_CATALOG } from './data';
import { ANIME_TH } from './thaiText';
import type { Catalog } from './types';

/** Overlay hand-written Thai synopsis/short onto the catalog (survives rebuilds). */
function applyThaiText(cat: Catalog): Catalog {
  return {
    ...cat,
    anime: cat.anime.map((a) => {
      const th = ANIME_TH[a.id];
      return th ? { ...a, synopsis: th.synopsis ?? a.synopsis, short: th.short ?? a.short } : a;
    }),
  };
}

export interface DataState {
  catalog: Catalog | null;
  loading: boolean;
  /** set when the static catalog is missing and we fell back to the curated dataset */
  warning: string | null;
}

/**
 * Loads the static catalog (public/catalog.json) built from AniList by
 * `npm run build:catalog`. It always ships images and needs no API at runtime.
 * If the file is missing (never built), fall back to the curated Thai dataset.
 */
export function useAnimeData(): DataState {
  const [state, setState] = useState<DataState>({ catalog: null, loading: true, warning: null });

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}catalog.json`, { cache: 'no-cache' });
        if (res.ok) {
          const cat = (await res.json()) as Catalog;
          if (alive && Array.isArray(cat.anime) && cat.anime.length) {
            setState({ catalog: applyThaiText(cat), loading: false, warning: null });
            return;
          }
        }
      } catch {
        /* no static catalog yet */
      }
      if (alive) {
        setState({
          catalog: FALLBACK_CATALOG,
          loading: false,
          warning: 'ยังไม่มี catalog.json — รัน `npm run build:catalog` เพื่อดึงข้อมูลจริง',
        });
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  return state;
}
