import { useEffect, useState } from 'react';

const assetCache = new Map<string, boolean>();

/**
 * Checks whether a static public asset (like a resume PDF) actually exists
 * and is NOT a Vite SPA HTML fallback page.
 */
export function useAssetAvailable(path: string, expectedContentTypeIncludes?: string): {
  available: boolean;
  checking: boolean;
} {
  const [state, setState] = useState<{ available: boolean; checking: boolean }>(() => {
    if (assetCache.has(path)) {
      return { available: Boolean(assetCache.get(path)), checking: false };
    }
    return { available: false, checking: true };
  });

  useEffect(() => {
    if (assetCache.has(path)) {
      setState({ available: Boolean(assetCache.get(path)), checking: false });
      return;
    }

    let cancelled = false;
    fetch(path, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        const isHtmlFallback = ct.includes('text/html');
        const matchesType = expectedContentTypeIncludes
          ? ct.includes(expectedContentTypeIncludes.toLowerCase())
          : !isHtmlFallback;
        const ok = res.ok && !isHtmlFallback && matchesType;
        assetCache.set(path, ok);
        setState({ available: ok, checking: false });
      })
      .catch(() => {
        if (cancelled) return;
        assetCache.set(path, false);
        setState({ available: false, checking: false });
      });

    return () => {
      cancelled = true;
    };
  }, [path, expectedContentTypeIncludes]);

  return state;
}
