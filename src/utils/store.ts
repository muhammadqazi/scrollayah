import { useSyncExternalStore } from 'react';

/**
 * A tiny observable value for state shared between screens. Values are replaced, never mutated,
 * so `useValue` with a selector only re-renders when the selected part changes.
 */
export type Store<T> = {
  get(): T;
  set(next: T | ((current: T) => T)): void;
  subscribe(listener: () => void): () => void;
  useValue(): T;
  useValue<S>(select: (value: T) => S): S;
};

export function createStore<T>(initial: T | (() => T)): Store<T> {
  let value: T | undefined;
  let ready = false;
  const listeners = new Set<() => void>();

  const get = () => {
    if (!ready) {
      value = typeof initial === 'function' ? (initial as () => T)() : initial;
      ready = true;
    }
    return value as T;
  };

  const set = (next: T | ((current: T) => T)) => {
    const resolved = typeof next === 'function' ? (next as (current: T) => T)(get()) : next;
    if (Object.is(resolved, value)) return;
    value = resolved;
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  function useValue(): T;
  function useValue<S>(select: (value: T) => S): S;
  function useValue<S>(select?: (value: T) => S) {
    return useSyncExternalStore(subscribe, () => (select ? select(get()) : get()));
  }

  return { get, set, subscribe, useValue };
}
