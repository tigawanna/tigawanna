import type { Collection } from "@tanstack/db";
import { createSignal, createStore, onSettled, reconcile } from "solid-js";

/**
 * Bridges a TanStack DB collection into a Solid 2 store.
 *
 * Rows are kept in a `createStore` and diffed with `reconcile`, so a single
 * row change only updates the DOM nodes bound to that row. Signals are used
 * only for the scalar readiness flag.
 */
export function useCollection<T extends { id: string }>(
  collection: Collection<T, string>,
  normalize?: (row: T) => T,
) {
  const [rows, setRows] = createStore<T[]>([]);
  const [ready, setReady] = createSignal(false);

  onSettled(() => {
    const sync = () => {
      const values = [...collection.values()];
      setRows(reconcile(normalize ? values.map(normalize) : values, "id"));
      setReady(true);
    };

    void collection.preload().then(sync).catch(() => setReady(true));
    const subscription = collection.subscribeChanges(sync);
    return () => subscription.unsubscribe();
  });

  return { rows, ready };
}
