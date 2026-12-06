import { describe, expect, test } from "bun:test";
import {
  bfs, bfsAll, bigints, blocks, chunks, columns, combinations, counts, csv, digits, dijkstra, DOWN, fields, gcd, Grid,
  ints, KeyMap, keyOf, KeySet, lcm, LEFT, lines, max, maxBy, min, minBy, MinHeap, mod, pairs, permutations, Pos, product,
  range, RIGHT, rows, sorted, sortedBy, sum, table, transpose, uints, unique, UP, windows, zip,
} from "./index.ts";

describe("parse", () => {
  test("ints handles signs and ranges", () => {
    expect(ints("p=3,-4 v=-1,2")).toEqual([3, -4, -1, 2]);
    expect(ints("3-7,10-12")).toEqual([3, 7, 10, 12]);
    expect(ints("-5 - 6 x-7")).toEqual([-5, 6, -7]);
    expect(ints("no numbers")).toEqual([]);
    expect(uints("a-1 b-22")).toEqual([1, 22]);
    expect(bigints("x=-90071992547409931")).toEqual([-90071992547409931n]);
  });

  test("rows and columns", () => {
    const text = "3   4\n4   3\n2   5\n";
    expect(rows(text)).toEqual([[3, 4], [4, 3], [2, 5]]);
    expect(columns(text)).toEqual([[3, 4, 2], [4, 3, 5]]);
    expect(() => columns("1 2\n3")).toThrow("line 2");
  });

  test("separated values", () => {
    expect(csv("1, -2,3\n4,5\n").map(Number)).toEqual([1, -2, 3, 4, 5]);
    expect(fields(" 1  2\t3\n4 ")).toEqual(["1", "2", "3", "4"]);
    expect(lines("a\r\nb\n\nc\n")).toEqual(["a", "b", "", "c"]);
    expect(table("a: 1 2\nb: 3\n", ": ")).toEqual([["a", "1 2"], ["b", "3"]]);
    expect(blocks("a\nb\n\nc\n\n\nd\n")).toEqual(["a\nb", "c", "d"]);
    expect(digits("a1b2\n30")).toEqual([1, 2, 3, 0]);
  });
});

describe("Pos", () => {
  test("turning cycles through DIRS4", () => {
    expect(UP.turnRight()).toEqual(RIGHT);
    expect(RIGHT.turnRight()).toEqual(DOWN);
    expect(DOWN.turnRight()).toEqual(LEFT);
    expect(LEFT.turnRight()).toEqual(UP);
    expect(UP.turnLeft()).toEqual(LEFT);
    expect(Pos.fromArrow(">")).toBe(RIGHT);
    expect(Pos.fromArrow("x")).toBeUndefined();
  });

  test("arithmetic", () => {
    const p = new Pos(2, 3).add(RIGHT.scale(4)).sub(DOWN);
    expect(p).toEqual(new Pos(6, 2));
    expect(p.equals(new Pos(6, 2))).toBe(true);
    expect(p.manhattan(Pos.ORIGIN)).toBe(8);
    expect(p.key).toBe("6,2");
    expect(Pos.ORIGIN.neighbors8()).toHaveLength(8);
  });
});

describe("KeyMap and KeySet", () => {
  test("compare keys by value", () => {
    const seen = new KeySet<Pos>();
    expect(seen.add(new Pos(1, 2))).toBe(true);
    expect(seen.add(new Pos(1, 2))).toBe(false);
    expect(seen.has(new Pos(1, 2))).toBe(true);
    expect(seen.size).toBe(1);

    const map = new KeyMap<[Pos, Pos], number>();
    map.set([Pos.ORIGIN, UP], 5);
    expect(map.get([new Pos(0, 0), new Pos(0, -1)])).toBe(5);
    expect(map.get([Pos.ORIGIN, DOWN])).toBeUndefined();
    expect(map.update([Pos.ORIGIN, UP], 0, (n) => n + 1)).toBe(6);
    expect(map.update([Pos.ORIGIN, LEFT], 0, (n) => n + 1)).toBe(1);
    expect(map.entries()).toHaveLength(2);
    expect(map.delete([Pos.ORIGIN, UP])).toBe(true);
    expect([...map].map(([, value]) => value)).toEqual([1]);
  });

  test("keyOf tells different shapes apart", () => {
    expect(keyOf([1, [2, 3]])).not.toBe(keyOf([[1, 2], 3]));
    expect(keyOf({ a: 1 })).toBe(keyOf({ a: 1 }));
    expect(keyOf({ a: 1 })).not.toBe(keyOf({ a: 2 }));
  });
});

describe("Grid", () => {
  const TEXT = "S.#\n..#\n#.E\n";

  test("parse and index", () => {
    const grid = Grid.parse(TEXT);
    expect([grid.width, grid.height]).toEqual([3, 3]);
    expect(grid.at(new Pos(2, 0))).toBe("#");
    expect(grid.get(new Pos(3, 0))).toBeUndefined();
    expect(grid.get(new Pos(0, -1))).toBeUndefined();
    expect(() => grid.at(new Pos(3, 0))).toThrow("outside");
    expect(grid.find("E")).toEqual(new Pos(2, 2));
    expect(grid.find("?")).toBeUndefined();
    expect(grid.findAll("#")).toHaveLength(3);

    const copy = grid.clone();
    copy.set(new Pos(1, 1), "O");
    expect(String(copy)).toBe("S.#\n.O#\n#.E");
    expect(grid.at(new Pos(1, 1))).toBe(".");
  });

  test("neighbors stay on the grid", () => {
    const grid = Grid.parse(TEXT);
    expect(grid.neighbors4(Pos.ORIGIN)).toHaveLength(2);
    expect(grid.neighbors8(Pos.ORIGIN)).toHaveLength(3);
    expect(grid.neighbors8(new Pos(1, 1))).toHaveLength(8);
  });

  test("parseWith and filled", () => {
    const numbers = Grid.parseWith("12\n34", Number);
    expect(sum(numbers.entries().map(([, value]) => value))).toBe(10);
    expect(numbers.positions().at(-1)).toEqual(new Pos(1, 1));
    const blank = Grid.filled(4, 2, false);
    expect(blank.rows()).toEqual([[false, false, false, false], [false, false, false, false]]);
    expect(() => Grid.parse("ab\nc")).toThrow("line 2");
  });

  test("rotateRight and mirror", () => {
    const grid = Grid.parse("abc\ndef");
    const turned = grid.rotateRight();
    expect([turned.width, turned.height]).toEqual([2, 3]);
    expect(String(turned)).toBe("da\neb\nfc");
    expect(String(grid.mirror())).toBe("cba\nfed");
    expect(String(grid.rotateRight().rotateRight().rotateRight().rotateRight())).toBe("abc\ndef");
    expect(String(grid)).toBe("abc\ndef");
  });
});

describe("search", () => {
  test("bfs counts steps", () => {
    expect(bfs(1, (n) => [n * 2, n + 3], (n) => n === 11)).toBe(3); // 1 -> 4 -> 8 -> 11
    expect(bfs<number>(0, () => [], (n) => n === 1)).toBeUndefined();
  });

  test("bfs over a grid with Pos states", () => {
    const grid = Grid.parse("S.#\n..#\n#.E");
    const steps = bfs(
      grid.find("S")!,
      (pos) => grid.neighbors4(pos).filter((next) => grid.at(next) !== "#"),
      (pos) => grid.at(pos) === "E",
    );
    expect(steps).toBe(4);
  });

  test("bfsAll floods", () => {
    const steps = bfsAll(0, (n) => (n < 5 ? [n + 1] : []));
    expect(steps.size).toBe(6);
    expect(steps.get(5)).toBe(5);
  });

  test("dijkstra prefers a cheap detour", () => {
    const edges = (node: string): [string, number][] =>
      node === "a" ? [["c", 10], ["b", 1]] : node === "b" ? [["c", 2]] : [];
    expect(dijkstra("a", edges, (node) => node === "c")).toBe(3);
    expect(dijkstra("c", edges, (node) => node === "a")).toBeUndefined();
  });

  test("MinHeap pops in priority order", () => {
    const heap = new MinHeap<string>();
    [5, 1, 4, 2, 3, 1].forEach((priority, i) => heap.push(priority, `item${i}`));
    const order: number[] = [];
    for (let entry = heap.pop(); entry; entry = heap.pop()) order.push(entry[0]);
    expect(order).toEqual([1, 1, 2, 3, 4, 5]);
    expect(heap.size).toBe(0);
  });
});

describe("arrays", () => {
  const nums = [3, 9, 2, 9, 4];

  test("totals and extremes", () => {
    expect(sum(nums)).toBe(27);
    expect(product(nums)).toBe(1944);
    expect([min(nums), max(nums)]).toEqual([2, 9]);
    expect(maxBy(["bb", "a", "cc"], (word) => word.length)).toBe("bb");
    expect(minBy(nums, (n) => Math.abs(n - 5))).toBe(4);
    expect(maxBy([], () => 0)).toBeUndefined();
  });

  test("sorting", () => {
    expect(sorted([10, 9, 100, 1])).toEqual([1, 9, 10, 100]);
    expect(sorted(["b", "a"])).toEqual(["a", "b"]);
    expect(nums).toEqual([3, 9, 2, 9, 4]);
    const byFrequency = sortedBy(counts(nums), ([n, count]) => [-count, n]);
    expect(byFrequency).toEqual([[9, 2], [2, 1], [3, 1], [4, 1]]);
  });

  test("counting and grouping", () => {
    expect(counts("hello").get("l")).toBe(2);
    expect(unique(nums)).toEqual([3, 9, 2, 4]);
    expect(range(3)).toEqual([0, 1, 2]);
    expect(range(2, 5)).toEqual([2, 3, 4]);
    expect(zip([1, 2, 3], ["a", "b"])).toEqual([[1, "a"], [2, "b"]]);
    expect(windows([1, 2, 3], 2)).toEqual([[1, 2], [2, 3]]);
    expect(chunks([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(transpose([[1, 2, 3], [4, 5, 6]])).toEqual([[1, 4], [2, 5], [3, 6]]);
  });

  test("combinatorics", () => {
    expect(combinations([1, 2, 3], 2)).toEqual([[1, 2], [1, 3], [2, 3]]);
    expect(pairs(nums)).toHaveLength(10);
    expect(permutations([1, 2, 3])).toHaveLength(6);
    expect(permutations([1, 2, 3], 2)).toHaveLength(6);
  });

  test("number helpers", () => {
    expect(mod(-1, 5)).toBe(4);
    expect(gcd(12, -18)).toBe(6);
    expect(gcd(0, 7)).toBe(7);
    expect(lcm(4, 6)).toBe(12);
    expect(lcm(0, 6)).toBe(0);
    expect([3, 4, 6].reduce(lcm, 1)).toBe(12);
  });
});
