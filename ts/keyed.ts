// Maps and sets that compare keys by value. A plain `Map` / `Set` compares
// objects by identity, so `new Set([new Pos(1, 2)]).has(new Pos(1, 2))` is
// false. These turn each key into a string first.

/**
 * A string that is equal for equal values: primitives, arrays (tuples),
 * anything with its own `toString` (such as `Pos`), and plain objects.
 */
export function keyOf(value: unknown): string {
  if (typeof value !== "object" || value === null) return String(value);
  if (Array.isArray(value)) return `[${value.map(keyOf).join(",")}]`;
  if (value.toString !== Object.prototype.toString) return value.toString();
  return JSON.stringify(value);
}

/** A `Map` whose keys are compared by value: `new KeyMap<Pos, number>()`. */
export class KeyMap<K, V> {
  private readonly items = new Map<string, [K, V]>();

  constructor(
    entries: Iterable<readonly [K, V]> = [],
    private readonly key: (key: K) => string = keyOf,
  ) {
    for (const [k, v] of entries) this.set(k, v);
  }

  get size(): number {
    return this.items.size;
  }

  get(key: K): V | undefined {
    return this.items.get(this.key(key))?.[1];
  }

  set(key: K, value: V): this {
    this.items.set(this.key(key), [key, value]);
    return this;
  }

  has(key: K): boolean {
    return this.items.has(this.key(key));
  }

  delete(key: K): boolean {
    return this.items.delete(this.key(key));
  }

  /**
   * Replaces the value for `key` with `change(current)`, starting from
   * `initial` if the key is new. Counting: `map.update(pos, 0, (n) => n + 1)`.
   */
  update(key: K, initial: V, change: (current: V) => V): V {
    const id = this.key(key);
    const next = change(this.items.get(id)?.[1] ?? initial);
    this.items.set(id, [key, next]);
    return next;
  }

  keys(): K[] {
    return [...this.items.values()].map(([key]) => key);
  }

  values(): V[] {
    return [...this.items.values()].map(([, value]) => value);
  }

  entries(): [K, V][] {
    return [...this.items.values()];
  }

  [Symbol.iterator](): IterableIterator<[K, V]> {
    return this.items.values();
  }
}

/** A `Set` whose members are compared by value: `new KeySet<Pos>()`. */
export class KeySet<T> {
  private readonly items = new Map<string, T>();

  constructor(
    values: Iterable<T> = [],
    private readonly key: (value: T) => string = keyOf,
  ) {
    for (const value of values) this.add(value);
  }

  get size(): number {
    return this.items.size;
  }

  /** Adds the value. Returns `true` if it was new, `false` if already present. */
  add(value: T): boolean {
    const id = this.key(value);
    if (this.items.has(id)) return false;
    this.items.set(id, value);
    return true;
  }

  has(value: T): boolean {
    return this.items.has(this.key(value));
  }

  delete(value: T): boolean {
    return this.items.delete(this.key(value));
  }

  values(): T[] {
    return [...this.items.values()];
  }

  [Symbol.iterator](): IterableIterator<T> {
    return this.items.values();
  }
}
