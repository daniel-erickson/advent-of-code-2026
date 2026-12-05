use aoc::prelude::*;

fn part1(input: &str) -> i64 {
    ints::<i64>(input)
        .iter()
        .counts()
        .into_iter()
        .sorted_by_key(|&(n, count)| (Reverse(count), n))
        .take(3)
        .map(|(n, _)| *n)
        .product()
}

fn part2(input: &str) -> i64 {
    ints::<i64>(input)
        .iter()
        .counts()
        .into_iter()
        .sorted_by_key(|&(n, count)| (count, n))
        .take(3)
        .map(|(n, _)| *n)
        .product()
}

aoc::main!(part1, part2);

#[cfg(test)]
mod tests {
    use super::*;

    const EXAMPLE: &str = include_str!("example.txt").trim_ascii_end();

    #[test]
    fn part1_example() {
        assert_eq!(part1(EXAMPLE), 186276);
    }

    #[test]
    fn part2_example() {
        assert_eq!(part2(EXAMPLE), 193050);
    }
}
