import { lines, run } from "aoc";

const parseWire = (wire: string) => {
  const [id, connections] = wire.split('-')

  return connections.split(',').map(val => [Number(id), Number(val)])
}

const buildGrid = (input: string): number[][] => {
  const wires = lines(input).map(parseWire);
  const flatPairs: number[][] = wires.flat();

  const adjacent = new Map<number, number[]>();

  const link = (from: number, to: number) => {
    const list = adjacent.get(from) ?? [];
    list.push(to);
    adjacent.set(from, list);
  };

  for (const [a, b] of flatPairs) {
    link(a, b);
    link(b, a);
  }

  const corners = [...adjacent].filter(([, list]) => list.length === 2).map(([n]) => n);

  const start = corners[0];
  const seed = [start, adjacent.get(start)![0]];

  const grid: number[][] = [seed];
  const inGrid: Set<number> = new Set(seed);

  const unplaced = (value: number) =>
    (adjacent.get(value) ?? []).filter(n => !inGrid.has(n));

  // Get the candidate with the least moves
  const getRankedCandidates = (value: number) =>
    unplaced(value).toSorted((a, b) => unplaced(a).length - unplaced(b).length);

  let index = 0;

  const place = (value: number | undefined) => {
    if (value === undefined) {
      throw new Error('no candidate found')
    }
    grid[index].push(value)
    inGrid.add(value)
  };

  while (inGrid.size < adjacent.size) {
    // Build out the first row
    if (index === 0) {
      const latestValue = grid[index].at(-1)!;
      const rankedCandidates = getRankedCandidates(latestValue);

      if (rankedCandidates.length === 1) {
        grid.push([])
        index += 1;
        continue;
      }
      place(rankedCandidates[0])
    // subsequent rows i can just get the number above
    } else {
      if (grid[index].length === grid[index - 1].length) {
        grid.push([])
        index += 1;
        continue;
      }

      const x = grid[index].length;
      const above = grid[index - 1][x];

      place(getRankedCandidates(above)[0])
    }
  }

  return grid;
}

const mirror = (grid: number[][]) => grid.map(row => row.toReversed());

const rotate = (grid: number[][]) =>
  grid[0].map((_, x) => grid.map(row => row[x]).reverse());

const findLight = (grid: number[][], id: number) => {
  const y = grid.findIndex(row => row.includes(id));
  return [grid[y].indexOf(id), y];
};

const offset = (grid: number[][], id: number, target: number[]) => {
  const [x, y] = findLight(grid, id);
  return [target[0] - x, target[1] - y];
};

const LIGHT_1 = [47, 30];
const LIGHT_2 = [29, 59];
const LIGHT_3 = [56, 35];
const TARGETS = [LIGHT_1, LIGHT_2, LIGHT_3];

const areAllOffsetsAligned = (o1: number[], o2: number[], o3: number[]): boolean => {
  const same = (a: number[], b: number[]) => a[0] === b[0] && a[1] === b[1];

  return same(o1, o2) && same(o1, o3);
}

const alignGrid = (grid: number[][], targets: number[][]) => {
  let current = grid;

  for (let attempt = 0; attempt < 8; attempt++) {
    const o1 = offset(current, 1, targets[0]);
    const o2 = offset(current, 2, targets[1]);
    const o3 = offset(current, 3, targets[2]);

    if (areAllOffsetsAligned(o1, o2, o3)) {
      return { grid: current, offset: o1 };
    }

    current = attempt === 3 ? mirror(rotate(current)) : rotate(current);
  }

  throw new Error('no orientation lines up lights 1, 2 and 3');
}

export function part1(input: string): number {
  const grid = buildGrid(input);

  return grid[Math.floor(grid.length / 2)][Math.floor(grid[0].length / 2)];
}

export function part2(input: string, targets = TARGETS, light = 2026): string {
  const grid = buildGrid(input);

  const { grid: alignedGrid, offset: shift } = alignGrid(grid, targets);
  const [x, y] = findLight(alignedGrid, light);

  return `${x + shift[0]},${y + shift[1]}`;
}

run(import.meta, part1, part2);
