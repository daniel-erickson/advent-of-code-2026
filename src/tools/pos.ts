// 2D positions and directions. `y` grows downwards, matching how grids are
// read from the input, so UP is (0, -1).

/**
 * An immutable 2D point or direction.
 *
 * Two `Pos` with the same coordinates are different objects, so they don't
 * work as `Map` / `Set` keys directly: use `KeyMap` / `KeySet`, or `pos.key`.
 */
export class Pos {
  static readonly ORIGIN = new Pos(0, 0);
  static readonly UP = new Pos(0, -1);
  static readonly RIGHT = new Pos(1, 0);
  static readonly DOWN = new Pos(0, 1);
  static readonly LEFT = new Pos(-1, 0);

  /** The four orthogonal directions, clockwise from up. */
  static readonly DIRS4: readonly Pos[] = [Pos.UP, Pos.RIGHT, Pos.DOWN, Pos.LEFT];

  /** All eight directions, clockwise from up. */
  static readonly DIRS8: readonly Pos[] = [
    Pos.UP,
    new Pos(1, -1),
    Pos.RIGHT,
    new Pos(1, 1),
    Pos.DOWN,
    new Pos(-1, 1),
    Pos.LEFT,
    new Pos(-1, -1),
  ];

  constructor(
    readonly x: number,
    readonly y: number,
  ) {}

  /** The direction for one of `^ > v <` or `U R D L` / `N E S W`. */
  static fromArrow(char: string): Pos | undefined {
    switch (char) {
      case "^": case "U": case "N": return Pos.UP;
      case ">": case "R": case "E": return Pos.RIGHT;
      case "v": case "D": case "S": return Pos.DOWN;
      case "<": case "L": case "W": return Pos.LEFT;
      default: return undefined;
    }
  }

  add(other: Pos): Pos {
    return new Pos(this.x + other.x, this.y + other.y);
  }

  sub(other: Pos): Pos {
    return new Pos(this.x - other.x, this.y - other.y);
  }

  scale(factor: number): Pos {
    return new Pos(this.x * factor, this.y * factor);
  }

  /** Rotates a direction 90° clockwise (as seen on screen). */
  turnRight(): Pos {
    return new Pos(0 - this.y, this.x);
  }

  /** Rotates a direction 90° anticlockwise (as seen on screen). */
  turnLeft(): Pos {
    return new Pos(this.y, 0 - this.x);
  }

  manhattan(other: Pos): number {
    return Math.abs(this.x - other.x) + Math.abs(this.y - other.y);
  }

  equals(other: Pos): boolean {
    return this.x === other.x && this.y === other.y;
  }

  /** The four orthogonally adjacent positions (not bounds-checked). */
  neighbors4(): Pos[] {
    return Pos.DIRS4.map((dir) => this.add(dir));
  }

  /** The eight surrounding positions (not bounds-checked). */
  neighbors8(): Pos[] {
    return Pos.DIRS8.map((dir) => this.add(dir));
  }

  /** `"x,y"`: a string that identifies this position, for use as a map key. */
  get key(): string {
    return `${this.x},${this.y}`;
  }

  toString(): string {
    return this.key;
  }
}

export const UP = Pos.UP;
export const RIGHT = Pos.RIGHT;
export const DOWN = Pos.DOWN;
export const LEFT = Pos.LEFT;
