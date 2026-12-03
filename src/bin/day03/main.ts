import { run, Grid, RIGHT, DOWN, table, Pos } from "aoc";

function walkUntil(grid: Grid<string>, start: Pos, dir: Pos, target: string): Pos | undefined {
  let pos = start.add(dir);
  while (grid.inBounds(pos)) {
    if (grid.at(pos) === target) return pos;
    pos = pos.add(dir);
  }
  return undefined;                     // reached the edge without finding it
}

const findAllSquaresFrom = (startPos: Pos, grid: Grid<string>): number => {
  let currentIndex = startPos.x
  let returnValue = 0;
  let currentPos = startPos;
  while (currentIndex < grid.width) {
    const result = walkUntil(grid, currentPos, RIGHT, '#')
    if (!result) break;
    const howFarWeWalked = result.x - startPos.x;
    const hasBottomPost = grid.get(new Pos(startPos.x, startPos.y + howFarWeWalked)) == '#'
    const hasDiagonalPost = grid.get(new Pos(startPos.x + howFarWeWalked, startPos.y + howFarWeWalked)) == '#'

    if (hasDiagonalPost && hasBottomPost) {
      returnValue+=1
    }
    currentPos = result;
    currentIndex = result.x;
  }
  return returnValue;
}

const findAllSquaresFromDiagonal = (startPos: Pos, trees: Pos[], grid: Grid<string>): number => {
  let returnValue = 0;

  for (const pos of trees) {
    const diffX = pos.x - startPos.x;
    const diffY = pos.y - startPos.y;

    if (diffX < 1 || diffY < 0) continue;

    const hasBottomLeftPost = grid.get(new Pos(startPos.x - diffY, startPos.y + diffX)) === '#';
    const hasBottomRightPost = grid.get(new Pos(pos.x - diffY, pos.y + diffX)) === '#';

    if (hasBottomLeftPost && hasBottomRightPost) {
      returnValue += 1;
    }
  }
  return returnValue;
}


export function part1(input: string): number {
  const data = Grid.parse(input);


  let squares = 0;
  for (const pos of data.findAll("#")) {
    squares += findAllSquaresFrom(pos, data);
  }


  return squares;
}


export function part2(input: string): number {
  const data = Grid.parse(input);
  const trees = data.findAll("#");

  let squares = 0;
  for (const pos of trees) {
    squares += findAllSquaresFromDiagonal(pos, trees, data);
  }
  return squares;
}

run(import.meta, part1, part2);
