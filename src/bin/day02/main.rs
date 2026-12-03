use aoc::prelude::*;

const ORDER_CHARS: &str = "roygbv";

fn distance_to(current: char, destination: char) -> usize {
    let start_index = ORDER_CHARS.find(current).unwrap();
    let end_index = ORDER_CHARS.find(destination).unwrap();

    if start_index < end_index {
        return end_index - start_index;
    }
    ORDER_CHARS.len() - start_index + end_index
}

fn part1(input: &str) -> usize {
    let mut chars = vec!['r'];
    chars.extend(input.chars());

    let mut total = 0;
    for i in 0..chars.len() - 1 {
        total += distance_to(chars[i], chars[i + 1]);
    }
    total
}

fn part2(input: &str) -> usize {
    let mut sorted: Vec<char> = input.chars().collect();

    sorted.sort_by_key(|&val| Reverse(distance_to('r', val)));

    let mut final_chars = vec!['r'];
    final_chars.extend(sorted);

    let mut total = 0;
    for i in 0..final_chars.len() - 1 {
        total += distance_to(final_chars[i], final_chars[i + 1]);
    }
    total
}

aoc::main!(part1, part2);

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn part1_examples() {
        assert_eq!(part1("obbvb"), 16);
        assert_eq!(part1("roygbv"), 11);
        assert_eq!(part1("vbgyor"), 30);
        assert_eq!(part1("vvvvvv"), 35);
    }

    #[test]
    fn part2_examples() {
        assert_eq!(part2("rybryb"), 32);
        assert_eq!(part2("vrvbvg"), 33);
        assert_eq!(part2("groovyyoyo"), 55);
        assert_eq!(part2("roygbvroygbvroygbv"), 103);
    }
}
