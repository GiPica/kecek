// Small in-memory cache with a time limit and a size cap. When full, the least recently used entry goes.
// No imports, so test/translate.test.mjs can load it directly with Node.
export class TtlCache<V> {
  private entries = new Map<string, { value: V; expires: number }>();
  private maxEntries: number;
  private ttlMs: number;
  private now: () => number;

  // Plain fields, not constructor parameter properties: Node's type stripping (npm test) cannot run those.
  constructor(maxEntries: number, ttlMs: number, now: () => number = Date.now) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
    this.now = now;
  }

  get(key: string): V | undefined {
    const hit = this.entries.get(key);
    if (!hit) return undefined;
    if (hit.expires <= this.now()) {
      this.entries.delete(key);
      return undefined;
    }
    // Re-insert so Map order tracks recent use: the first key is always the least recently used.
    this.entries.delete(key);
    this.entries.set(key, hit);
    return hit.value;
  }

  set(key: string, value: V) {
    this.entries.delete(key);
    this.entries.set(key, { value, expires: this.now() + this.ttlMs });
    if (this.entries.size > this.maxEntries) this.entries.delete(this.entries.keys().next().value as string);
  }

  get size() {
    return this.entries.size;
  }
}
