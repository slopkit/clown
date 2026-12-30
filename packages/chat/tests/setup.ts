import { beforeEach } from "vitest";

/**
 * Node 26 registers a `localStorage` global that is unavailable without
 * `--localstorage-file`, and it shadows the one jsdom provides, so the chat
 * prefs would silently never persist in tests. A small in-memory Storage keeps
 * the round trip honest; the real browser API has the same shape.
 */
class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

Object.defineProperty(globalThis, "Storage", {
  configurable: true,
  value: MemoryStorage,
});
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: new MemoryStorage(),
});

// React checks that tests wrap their updates in act().
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

// The chat window writes its layout record on every mount, so a test that
// changes the window would otherwise hand its record to the next test.
beforeEach(() => {
  localStorage.clear();
});
