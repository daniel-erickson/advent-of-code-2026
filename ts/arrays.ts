// The array and number helpers JavaScript doesn't ship with. These are the
// counterparts of what Rust's iterators and Itertools provide.

/** A value to sort by: a number, a string, or a tuple of them compared left to right. */
export type SortKey = number | string | readonly SortKey[];

function compareKeys(a: SortKey, b: SortKey): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const order = compareKeys(a[i]!, b[i]!);
      if (order !== 0) return order;
    }
    return a.length - b.length;
  }
  throw new TypeError("sort keys must all have the same shape");
}

export function sum(nums: Iterable<number>): number {
  let total = 0;
  for (const n of nums) total += n;
  return total;
}

export function product(nums: Iterable<number>): number {
  let total = 1;
  for (const n of nums) total *= n;
  return total;
}

/** The largest number. Unlike `Math.max(...nums)`, safe on very long arrays. */
export function max(nums: Iterable<number>): number {
  let best = -Infinity;
  for (const n of nums) if (n > best) best = n;
  return best;
}

/** The smallest number. Unlike `Math.min(...nums)`, safe on very long arrays. */
export function min(nums: Iterable<number>): number {
  let best = Infinity;
  for (const n of nums) if (n < best) best = n;
  return best;
}

/** The item with the largest key (the first one on ties), or `undefined` if empty. */
export function maxBy<T>(items: Iterable<T>, key: (item: T) => SortKey): T | undefined {
  let best: { item: T; key: SortKey } | undefined;
  for (const item of items) {
    const k = key(item);
    if (best === undefined || compareKeys(k, best.key) > 0) best = { item, key: k };
  }
  return best?.item;
}

/** The item with the smallest key (the first one on ties), or `undefined` if empty. */
export function minBy<T>(items: Iterable<T>, key: (item: T) => SortKey): T | undefined {
  let best: { item: T; key: SortKey } | undefined;
  for (const item of items) {
    const k = key(item);
    if (best === undefined || compareKeys(k, best.key) < 0) best = { item, key: k };
  }
  return best?.item;
}

/**
 * A sorted copy, smallest first. Numbers sort numerically, unlike a bare
 * `nums.sort()`, which compares them as strings.
 */
export function sorted<T extends number | string>(items: Iterable<T>): T[] {
  return [...items].sort(compareKeys);
}

/**
 * A sorted copy ordered by `key`, smallest first. The key can be a tuple to
 * sort by several things: `sortedBy(entries, ([n, count]) => [-count, n])`.
 */
export function sortedBy<T>(items: Iterable<T>, key: (item: T) => SortKey): T[] {
  return [...items]
    .map((item) => ({ item, key: key(item) }))
    .sort((a, b) => compareKeys(a.key, b.key))
    .map(({ item }) => item);
}

/** How many times each item appears. Items are compared like `Map` keys. */
export function counts<T>(items: Iterable<T>): Map<T, number> {
  const tally = new Map<T, number>();
  for (const item of items) tally.set(item, (tally.get(item) ?? 0) + 1);
  return tally;
}

/** Each distinct item once, in first-seen order. */
export function unique<T>(items: Iterable<T>): T[] {
  return [...new Set(items)];
}

/** `range(3)` is `[0, 1, 2]`; `range(2, 5)` is `[2, 3, 4]`. */
export function range(start: number, end?: number): number[] {
  const [from, to] = end === undefined ? [0, start] : [start, end];
  return Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
}

/** Pairs up two arrays, stopping at the shorter one. */
export function zip<A, B>(a: readonly A[], b: readonly B[]): [A, B][] {
  return Array.from({ length: Math.min(a.length, b.length) }, (_, i) => [a[i]!, b[i]!]);
}

/** Every run of `size` adjacent items: `windows([1, 2, 3], 2)` is `[[1, 2], [2, 3]]`. */
export function windows<T>(items: readonly T[], size: number): T[][] {
  return range(Math.max(0, items.length - size + 1)).map((i) => items.slice(i, i + size));
}

/** Consecutive groups of `size`; the last one may be shorter. */
export function chunks<T>(items: readonly T[], size: number): T[][] {
  return range(Math.ceil(items.length / size)).map((i) => items.slice(i * size, (i + 1) * size));
}

/** Every way to choose `size` items, keeping their original order. */
export function combinations<T>(items: readonly T[], size: number): T[][] {
  if (size === 0) return [[]];
  return items.flatMap((item, i) => combinations(items.slice(i + 1), size - 1).map((rest) => [item, ...rest]));
}

/** Every unordered pair of items. */
export function pairs<T>(items: readonly T[]): [T, T][] {
  return combinations(items, 2) as [T, T][];
}

/** Every ordering of `size` of the items (all of them by default). */
export function permutations<T>(items: readonly T[], size = items.length): T[][] {
  if (size === 0) return [[]];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)], size - 1).map((rest) => [item, ...rest]),
  );
}

/** Swaps rows and columns of a rectangular array of arrays. */
export function transpose<T>(matrix: readonly (readonly T[])[]): T[][] {
  return range(matrix[0]?.length ?? 0).map((column) => matrix.map((row) => row[column]!));
}

/** Remainder that is never negative: `mod(-1, 5)` is 4. Use for wrapping around. */
export function mod(a: number, n: number): number {
  return ((a % n) + n) % n;
}

/** Greatest common divisor; always non-negative. */
export function gcd(a: number, b: number): number {
  [a, b] = [Math.abs(a), Math.abs(b)];
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

/** Least common multiple; `lcm(0, n)` is 0. */
export function lcm(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : Math.abs((a / gcd(a, b)) * b);
}
