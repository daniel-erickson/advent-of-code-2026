use aoc::prelude::*;

const TREE: u8 = b'#';

fn walk_until(grid: &Grid<u8>, start: Pos, dir: Pos, target: u8) -> Option<Pos> {
    let mut pos = start + dir;
    while grid.in_bounds(pos) {
        if grid[pos] == target {
            return Some(pos);
        }
        pos += dir;
    }
    None
}

fn is_tree(grid: &Grid<u8>, pos: Pos) -> bool {
    grid.get(pos) == Some(&TREE)
}

fn find_all_squares_from(start: Pos, grid: &Grid<u8>) -> usize {
    let mut squares = 0;
    let mut current = start;
    while let Some(top_right) = walk_until(grid, current, RIGHT, TREE) {
        let side = top_right.x - start.x;
        let has_bottom_post = is_tree(grid, start + DOWN * side);
        let has_diagonal_post = is_tree(grid, start + Pos::new(side, side));

        if has_bottom_post && has_diagonal_post {
            squares += 1;
        }
        current = top_right;
    }
    squares
}

// This version is much better and solves both part 1 and 2 nicely, will keep the part 1 version for reference.
fn find_all_squares_from_diagonal(start: Pos, trees: &[Pos], grid: &Grid<u8>) -> usize {
    let mut squares = 0;
    for &pos in trees {
        let diff = pos - start;
        if diff.x < 1 || diff.y < 0 {
            continue;
        }

        let turned = Pos::new(-diff.y, diff.x);
        let has_bottom_left_post = is_tree(grid, start + turned);
        let has_bottom_right_post = is_tree(grid, pos + turned);

        if has_bottom_left_post && has_bottom_right_post {
            squares += 1;
        }
    }
    squares
}

fn part1(input: &str) -> usize {
    let grid = Grid::parse(input);
    grid.find_all(&TREE).map(|pos| find_all_squares_from(pos, &grid)).sum()
}

fn part2(input: &str) -> usize {
    let grid = Grid::parse(input);
    let trees: Vec<Pos> = grid.find_all(&TREE).collect();
    trees.iter().map(|&pos| find_all_squares_from_diagonal(pos, &trees, &grid)).sum()
}

aoc::main!(part1, part2);

#[cfg(test)]
mod tests {
    use super::*;

    const EXAMPLE: &str = include_str!("example.txt").trim_ascii_end();

    #[test]
    fn part1_example() {
        assert_eq!(part1(EXAMPLE), 2);
    }

    #[test]
    fn part2_example() {
        assert_eq!(part2(EXAMPLE), 2);
    }
}
