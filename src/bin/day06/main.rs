use aoc::prelude::*;

fn part1(input: &str) -> usize {
    let _ = input;
    0
}

fn part2(input: &str) -> usize {
    let _ = input;
    0
}

aoc::main!(part1, part2);

#[cfg(test)]
mod tests {
    use super::*;

    const EXAMPLE: &str = include_str!("example.txt").trim_ascii_end();

    #[test]
    fn part1_example() {
        assert_eq!(part1(EXAMPLE), 0);
    }

    #[test]
    fn part2_example() {
        assert_eq!(part2(EXAMPLE), 0);
    }
}
