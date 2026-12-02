// Generic graph searches over any state. You supply a function that lists the
// states reachable from a state; nothing needs to be built up front.
//
// States are compared by value using `keyOf`, so a `Pos`, a tuple such as
// `[pos, dir]`, a string or a number all work.

import { KeyMap, keyOf } from "./keyed.ts";

/** A priority queue that pops the entry with the smallest priority first. */
export class MinHeap<T> {
  private readonly heap: [number, T][] = [];

  get size(): number {
    return this.heap.length;
  }

  push(priority: number, value: T): void {
    const heap = this.heap;
    heap.push([priority, value]);
    let child = heap.length - 1;
    while (child > 0) {
      const parent = (child - 1) >> 1;
      if (heap[parent]![0] <= heap[child]![0]) break;
      [heap[parent], heap[child]] = [heap[child]!, heap[parent]!];
      child = parent;
    }
  }

  /** Removes and returns `[priority, value]` for the smallest priority. */
  pop(): [number, T] | undefined {
    const heap = this.heap;
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0 && last !== undefined) {
      heap[0] = last;
      let parent = 0;
      for (;;) {
        let smallest = parent;
        for (const child of [2 * parent + 1, 2 * parent + 2]) {
          if (child < heap.length && heap[child]![0] < heap[smallest]![0]) smallest = child;
        }
        if (smallest === parent) break;
        [heap[parent], heap[smallest]] = [heap[smallest]!, heap[parent]!];
        parent = smallest;
      }
    }
    return top;
  }
}

/**
 * Fewest steps from `start` to a state satisfying `goal`, or `undefined` if
 * there is no route.
 *
 *     const steps = bfs(
 *       grid.find("S")!,
 *       (pos) => grid.neighbors4(pos).filter((next) => grid.at(next) !== "#"),
 *       (pos) => grid.at(pos) === "E",
 *     );
 */
export function bfs<S>(
  start: S,
  next: (state: S) => Iterable<S>,
  goal: (state: S) => boolean,
  key: (state: S) => string = keyOf,
): number | undefined {
  const seen = new Set([key(start)]);
  const queue: [S, number][] = [[start, 0]];
  for (let head = 0; head < queue.length; head++) {
    const [state, distance] = queue[head]!;
    if (goal(state)) return distance;
    for (const reached of next(state)) {
      const id = key(reached);
      if (seen.has(id)) continue;
      seen.add(id);
      queue.push([reached, distance + 1]);
    }
  }
  return undefined;
}

/** The number of steps from `start` to every reachable state (a flood fill). */
export function bfsAll<S>(
  start: S,
  next: (state: S) => Iterable<S>,
  key: (state: S) => string = keyOf,
): KeyMap<S, number> {
  const steps = new KeyMap<S, number>([[start, 0]], key);
  const queue: [S, number][] = [[start, 0]];
  for (let head = 0; head < queue.length; head++) {
    const [state, distance] = queue[head]!;
    for (const reached of next(state)) {
      if (steps.has(reached)) continue;
      steps.set(reached, distance + 1);
      queue.push([reached, distance + 1]);
    }
  }
  return steps;
}

/**
 * Lowest total cost from `start` to a state satisfying `goal`, or `undefined`
 * if there is no route. `next` yields `[state, cost of that move]` pairs.
 */
export function dijkstra<S>(
  start: S,
  next: (state: S) => Iterable<readonly [S, number]>,
  goal: (state: S) => boolean,
  key: (state: S) => string = keyOf,
): number | undefined {
  const best = new Map<string, number>([[key(start), 0]]);
  const heap = new MinHeap<S>();
  heap.push(0, start);
  for (let entry = heap.pop(); entry !== undefined; entry = heap.pop()) {
    const [cost, state] = entry;
    if (cost > best.get(key(state))!) continue;
    if (goal(state)) return cost;
    for (const [reached, step] of next(state)) {
      const total = cost + step;
      const id = key(reached);
      const known = best.get(id);
      if (known === undefined || total < known) {
        best.set(id, total);
        heap.push(total, reached);
      }
    }
  }
  return undefined;
}
