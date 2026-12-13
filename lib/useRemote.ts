"use client";

import { useEffect, useState } from "react";

/**
 * Loads a list from the API in the browser. `items` is null while loading.
 * An empty list means staff left the section empty (hide it); `failed` means the
 * request failed, so callers can show their static fallback instead.
 */
export function useRemote<T>(load: () => Promise<T[]>) {
  const [state, setState] = useState<{ items: T[] | null; failed: boolean }>({ items: null, failed: false });

  useEffect(() => {
    let cancelled = false;
    load()
      .then((items) => !cancelled && setState({ items, failed: false }))
      .catch(() => !cancelled && setState({ items: [], failed: true }));
    return () => {
      cancelled = true;
    };
  }, [load]);

  return state;
}

/** API items, or `fallback` when the request failed. null while loading. */
export function useRemoteOr<T>(load: () => Promise<T[]>, fallback: T[]) {
  const { items, failed } = useRemote(load);
  return failed ? fallback : items;
}
