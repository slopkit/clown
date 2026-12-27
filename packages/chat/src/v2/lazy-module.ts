import { useEffect, useState } from "react";

/**
 * Resolve a lazily imported module once and re-render when it arrives.
 *
 * `load` must keep one identity across renders (a module-level loader): the
 * effect runs when the loader changes, and both the diff/highlighter and the
 * file-tree views pass a stable function that memoizes its import promise.
 */
export function useLazyModule<T>(load: () => Promise<T>): T | null {
  const [mod, setMod] = useState<T | null>(null);
  useEffect(() => {
    let alive = true;
    load().then(
      (loaded) => {
        if (alive) setMod(loaded);
      },
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [load]);
  return mod;
}
