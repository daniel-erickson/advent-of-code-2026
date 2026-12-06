// A dense 2D grid indexed by Pos, with bounds-checked access for the
// "look at my neighbours" puzzles.

import { lines } from "./parse.ts";
import { Pos } from "./pos.ts";

export class Grid<T> {
  private constructor(
    readonly width: number,
    readonly height: number,
    private readonly cells: T[],
  ) {}

  /**
   * Reads a character grid, one character per cell: `grid.get(pos) === "#"`.
   *
   * Throws if the lines aren't all the same length.
   */
  static parse(text: string): Grid<string> {
    return Grid.parseWith(text, (char) => char);
  }

  /** Reads a character grid, converting each character with `cell`, e.g. `Grid.parseWith(input, Number)`. */
  static parseWith<T>(text: string, cell: (char: string) => T): Grid<T> {
    const all = lines(text);
    const width = all[0]?.length ?? 0;
    const cells: T[] = [];
    all.forEach((line, y) => {
      if (line.length !== width) throw new Error(`grid line ${y + 1} has a different length`);
      for (const char of line) cells.push(cell(char));
    });
    return new Grid(width, all.length, cells);
  }

  /** A `width` × `height` grid with every cell set to `fill`. */
  static filled<T>(width: number, height: number, fill: T): Grid<T> {
    return new Grid(width, height, new Array<T>(width * height).fill(fill));
  }

  inBounds(pos: Pos): boolean {
    return pos.x >= 0 && pos.x < this.width && pos.y >= 0 && pos.y < this.height;
  }

  /** The cell at `pos`, or `undefined` if it is off the grid. */
  get(pos: Pos): T | undefined {
    return this.inBounds(pos) ? this.cells[pos.y * this.width + pos.x] : undefined;
  }

  /** The cell at `pos`. Throws if it is off the grid. */
  at(pos: Pos): T {
    this.check(pos);
    return this.cells[pos.y * this.width + pos.x]!;
  }

  /** Writes the cell at `pos`. Throws if it is off the grid. */
  set(pos: Pos, value: T): void {
    this.check(pos);
    this.cells[pos.y * this.width + pos.x] = value;
  }

  /** Every position on the grid, row by row. */
  positions(): Pos[] {
    const result: Pos[] = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) result.push(new Pos(x, y));
    }
    return result;
  }

  /** Every cell with its position, row by row. */
  entries(): [Pos, T][] {
    return this.positions().map((pos, index) => [pos, this.cells[index]!]);
  }

  /** The position of the first cell equal to `value`, e.g. the start marker. */
  find(value: T): Pos | undefined {
    const index = this.cells.indexOf(value);
    return index < 0 ? undefined : new Pos(index % this.width, Math.floor(index / this.width));
  }

  /** The positions of every cell equal to `value`. */
  findAll(value: T): Pos[] {
    return this.positions().filter((_, index) => this.cells[index] === value);
  }

  /** The orthogonal neighbours of `pos` that are on the grid. */
  neighbors4(pos: Pos): Pos[] {
    return pos.neighbors4().filter((next) => this.inBounds(next));
  }

  /** The surrounding positions of `pos` that are on the grid. */
  neighbors8(pos: Pos): Pos[] {
    return pos.neighbors8().filter((next) => this.inBounds(next));
  }

  /** The rows of the grid as arrays, top to bottom. */
  rows(): T[][] {
    const result: T[][] = [];
    for (let y = 0; y < this.height; y++) result.push(this.cells.slice(y * this.width, (y + 1) * this.width));
    return result;
  }

  /** A new grid turned 90° clockwise (as seen on screen): the left column becomes the top row. */
  rotateRight(): Grid<T> {
    const cells: T[] = [];
    for (let x = 0; x < this.width; x++) {
      for (let y = this.height - 1; y >= 0; y--) cells.push(this.cells[y * this.width + x]!);
    }
    return new Grid(this.height, this.width, cells);
  }

  /** A new grid flipped left to right. */
  mirror(): Grid<T> {
    return new Grid(this.width, this.height, this.rows().flatMap((row) => row.reverse()));
  }

  /** An independent copy. */
  clone(): Grid<T> {
    return new Grid(this.width, this.height, [...this.cells]);
  }

  /** The grid as it appeared in the input: `console.log(String(grid))`. */
  toString(): string {
    return this.rows()
      .map((row) => row.join(""))
      .join("\n");
  }

  private check(pos: Pos): void {
    if (!this.inBounds(pos)) throw new RangeError(`(${pos}) is outside the ${this.width}x${this.height} grid`);
  }
}
