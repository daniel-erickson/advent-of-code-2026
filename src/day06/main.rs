use aoc::prelude::*;

const TARGETS: [Pos; 3] = [Pos::new(47, 30), Pos::new(29, 59), Pos::new(56, 35)];
const LIGHT: u32 = 2026;

type Wires = HashMap<u32, Vec<u32>>;

fn parse_wires(input: &str) -> Wires {
    let mut wires = Wires::default();
    for line in input.lines() {
        let ids: Vec<u32> = uints(line);
        for &other in &ids[1..] {
            wires.entry(ids[0]).or_default().push(other);
            wires.entry(other).or_default().push(ids[0]);
        }
    }
    wires
}

fn unplaced(wires: &Wires, placed: &HashSet<u32>, light: u32) -> Vec<u32> {
    wires[&light].iter().copied().filter(|other| !placed.contains(other)).collect()
}

fn build_grid(input: &str) -> Grid<u32> {
    let wires = parse_wires(input);
    let size = wires.len().isqrt();
    assert_eq!(size * size, wires.len(), "the lights should form a square grid");

    let corner = wires.iter().filter(|(_, others)| others.len() == 2).map(|(&id, _)| id).min().expect("no corner light");

    let mut grid = Grid::new(size, size, 0);
    let mut placed = HashSet::default();

    for pos in grid.positions() {
        let light = if pos == Pos::ORIGIN {
            corner
        } else if pos.y == 0 {
            unplaced(&wires, &placed, grid[pos + LEFT])
                .into_iter()
                .min_by_key(|&candidate| unplaced(&wires, &placed, candidate).len())
                .expect("no candidate found")
        } else {
            *unplaced(&wires, &placed, grid[pos + UP]).first().expect("no candidate found")
        };
        grid[pos] = light;
        placed.insert(light);
    }

    grid
}

fn find_light(grid: &Grid<u32>, id: u32) -> Pos {
    grid.find(&id).unwrap_or_else(|| panic!("light {id} is not in the grid"))
}

fn align_grid(mut grid: Grid<u32>, targets: [Pos; 3]) -> (Grid<u32>, Pos) {
    for attempt in 0..8 {
        let shifts = [1, 2, 3].map(|id| targets[id as usize - 1] - find_light(&grid, id));
        if shifts.iter().all_equal() {
            return (grid, shifts[0]);
        }

        grid = if attempt == 3 { grid.rotate_right().mirror() } else { grid.rotate_right() };
    }

    panic!("no orientation lines up lights 1, 2 and 3");
}

fn part1(input: &str) -> u32 {
    let grid = build_grid(input);
    grid[Pos::new(grid.width / 2, grid.height / 2)]
}

fn part2(input: &str) -> String {
    let (grid, shift) = align_grid(build_grid(input), TARGETS);
    let pos = find_light(&grid, LIGHT) + shift;

    format!("{},{}", pos.x, pos.y)
}

aoc::main!(part1, part2);

#[cfg(test)]
mod tests {
    use super::*;

    const EXAMPLE: &str = include_str!("example.txt").trim_ascii_end();
    const EXAMPLE_TARGETS: [Pos; 3] = [Pos::new(11, 20), Pos::new(10, 22), Pos::new(12, 20)];

    #[test]
    fn part1_example() {
        assert_eq!(part1(EXAMPLE), 6);
    }

    #[test]
    fn part2_example() {
        let (grid, shift) = align_grid(build_grid(EXAMPLE), EXAMPLE_TARGETS);
        assert_eq!(find_light(&grid, 7) + shift, Pos::new(12, 22));
    }
}
