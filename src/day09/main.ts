import { Grid, run, Pos, UP, DOWN, LEFT, RIGHT } from "aoc";

//
// * `#` is an *obstruction*; no traces can pass through this tile.
// * `.` is a *damaged trace*. A trace clearly was supposed to be here, but you can't tell what shape it needs to be.
// * `|` is a *vertical trace*. It connects to the tiles above and below it.
// * `-` is a *horizontal trace*. It connects to its left and right.
// * The last four types of tiles are all *corner-shaped traces*:
//   * `F` connects to the tile *below* it and the tile to the *right*.
//   * `7` connects to the tile *below* it and the tile to the *left*.
//   * `L` connects to the tile *above* it and the tile to the *right*.
//   * `J` connects to the tile *above* it and the tile to the *left*.
//
const TILES = ["#", ".", "|", "-", "F", "7", "L", "J"] as const;

type Tile = (typeof TILES)[number];

type Shape = Exclude<Tile, "#" | ".">;

type Direction = Pos;

const ALL_DIRECTIONS = [UP, DOWN, LEFT, RIGHT];

const SLOTS: Record<Shape, readonly Direction[]> = {
  "|": [UP, DOWN],
  "-": [LEFT, RIGHT],
  F: [DOWN, RIGHT],
  "7": [DOWN, LEFT],
  L: [UP, RIGHT],
  J: [UP, LEFT],
};

const PRINT_TIME: Record<Shape, number> = {
  "|": 2,
  "-": 3,
  F: 5,
  "7": 7,
  L: 11,
  J: 13,
};

const SHAPES = Object.keys(SLOTS) as Shape[];

const isTile = (ch: string): ch is Tile => (TILES as readonly string[]).includes(ch);

const isShape = (tile: Tile): tile is Shape => tile !== "#" && tile !== ".";

const parseTile = (ch: string): Tile => {
  if (!isTile(ch)) throw new Error(`Unknown tile: ${JSON.stringify(ch)}`);
  return ch;
};

const invertDirection = (dir: Direction): Direction => dir.scale(-1);

const hasSlot = (shape: Shape, dir: Direction): boolean => SLOTS[shape].some((slot) => slot.equals(dir));

const cannotConnect = (neighbor: Tile | undefined, slot: Direction): boolean => {
  if (neighbor === undefined) return true;
  if (neighbor === "#") return true;
  if (neighbor === ".") return false;
  return !hasSlot(neighbor, slot);
};

const candidates = (grid: Grid<Tile>, pos: Pos): Shape[] =>
  ALL_DIRECTIONS.reduce((options, dir) => {
    const neighbor = grid.get(pos.add(dir));
    if (cannotConnect(neighbor, invertDirection(dir))) {
      return options.filter((shape) => !hasSlot(shape, dir));
    }
    if (neighbor !== undefined && isShape(neighbor)) {
      return options.filter((shape) => hasSlot(shape, dir));
    }
    return options;
  }, SHAPES);

/** Total print time of every known trace on the board. */
const printTotal = (grid: Grid<Tile>): number =>
  grid
    .entries()
    .reduce((total, [pos, tile]) => (isShape(tile) ? total + PRINT_TIME[tile] * (1 + pos.y + 1000 * pos.x) : total), 0);

const canWeBuildATrace = (grid: Grid<Tile>): boolean => {
  let madeAMove = false;
  grid.findAll(".").forEach((pos) => {
    const [only, ...others] = candidates(grid, pos);
    if (only !== undefined && others.length === 0) {
      grid.set(pos, only);
      madeAMove = true;
    }
  });
  return madeAMove;
};

/**
 * Runs the part 1 deductions until no more new traces
 */
const attemptTraces = (grid: Grid<Tile>): boolean => {
  while (canWeBuildATrace(grid));
  return grid.findAll(".").every((pos) => candidates(grid, pos).length > 0);
};

/** We found a loop */
const hasLoopWithoutAllTraces = (grid: Grid<Tile>): boolean => {
  const traceCount = grid.entries().filter(([, tile]) => tile !== "#").length;
  const seen = Grid.filled(grid.width, grid.height, false);

  for (const [start, tile] of grid.entries()) {
    if (!isShape(tile) || seen.at(start)) continue;

    let pos = start;
    let cameFrom: Direction | undefined;
    let length = 0;
    while (true) {
      const here = grid.at(pos);
      if (!isShape(here) || seen.at(pos)) break; // open end: not a loop
      seen.set(pos, true);
      length++;

      const back = cameFrom;
      const dir = SLOTS[here].find((slot) => back === undefined || !slot.equals(back))!;
      cameFrom = invertDirection(dir);
      pos = pos.add(dir);

      if (pos.equals(start)) {
        if (length < traceCount) return true;
        break;
      }
    }
  }
  return false;
};

const fillInTraces = (grid: Grid<Tile>): Grid<Tile> | undefined => {
  if (!attemptTraces(grid)) return undefined;
  if (hasLoopWithoutAllTraces(grid)) return undefined;

  const dots = grid.findAll(".");
  if (dots.length === 0) return grid;

  // If this fails ill increase it to work on tiles with 3
  const pos = dots.find((p) => candidates(grid, p).length === 2);
  if (pos === undefined) throw new Error("no tile with exactly 2 choices");

  for (const shape of candidates(grid, pos)) {
    const attempt = grid.clone();
    attempt.set(pos, shape);
    const traces = fillInTraces(attempt);
    if (traces) return traces;
  }
  return undefined;
};

export const part1 = (input: string): number => {
  const circuitBoard = Grid.parseWith(input, parseTile);
  while (canWeBuildATrace(circuitBoard));
  return printTotal(circuitBoard);
};

export const part2 = (input: string): number => {
  const solved = fillInTraces(Grid.parseWith(input, parseTile));
  if (solved === undefined) throw new Error("no way to repair the board? I probably got something wrong");
  return printTotal(solved);
};

run(import.meta, part1, part2);
