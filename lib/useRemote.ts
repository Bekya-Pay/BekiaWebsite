"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** How early a section starts loading, measured from the edge of the viewport. */
const ROOT_MARGIN = "400px";

/**
 * Loads a list from the API in the browser, the first time its section comes near the viewport.
 *
 * Put the returned `ref` on the section's outer element. Until that element is within
 * `ROOT_MARGIN` of the screen nothing is requested and `items` stays null, which every section
 * already renders as its skeleton. Pass `{ eager: true }` for a section that renders nothing at
 * all while it has no data (the news bar), since there would be no element to watch.
 *
 * `items` is null while loading. An empty list means staff left the section empty (hide it);
 * `failed` means the request failed, so callers can show their static fallback instead.
 */
export function useRemote<T>(load: () => Promise<T[]>, { eager = false }: { eager?: boolean } = {}) {
  const [state, setState] = useState<{ items: T[] | null; failed: boolean }>({ items: null, failed: false });
  const [wanted, setWanted] = useState(eager);
  const observer = useRef<IntersectionObserver | null>(null);

  const stop = useCallback(() => {
    observer.current?.disconnect();
    observer.current = null;
  }, []);

  // A callback ref, not useRef + useEffect: the element may mount later than the first effect run
  // (a section behind a conditional), and this way the observer follows it either way.
  const ref = useCallback(
    (node: HTMLElement | null) => {
      stop();
      if (!node) return;
      if (typeof IntersectionObserver === "undefined") {
        setWanted(true); // older browser: no way to tell, so just load it
        return;
      }
      observer.current = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          setWanted(true);
          stop();
        },
        { rootMargin: ROOT_MARGIN },
      );
      observer.current.observe(node);
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  useEffect(() => {
    if (!wanted) return;
    let cancelled = false;
    load()
      .then((items) => !cancelled && setState({ items, failed: false }))
      .catch(() => !cancelled && setState({ items: [], failed: true }));
    return () => {
      cancelled = true;
    };
  }, [wanted, load]);

  return { ...state, ref };
}

/** API items, or `fallback` when the request failed. null while loading. */
export function useRemoteOr<T>(load: () => Promise<T[]>, fallback: T[]) {
  const { items, failed, ref } = useRemote(load);
  return { items: failed ? fallback : items, ref };
}

/**
 * The same for a single record (one news post). `load` must keep its identity between renders —
 * wrap it in `useCallback` keyed by the id — or the request repeats on every render.
 */
export function useRemoteOne<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{ item: T | null; failed: boolean }>({ item: null, failed: false });

  useEffect(() => {
    let cancelled = false;
    setState({ item: null, failed: false });
    load()
      .then((item) => !cancelled && setState({ item, failed: false }))
      .catch(() => !cancelled && setState({ item: null, failed: true }));
    return () => {
      cancelled = true;
    };
  }, [load]);

  return state;
}
