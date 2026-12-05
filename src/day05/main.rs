use aoc::prelude::*;

const NUM_PRESSES: usize = 3;
const SAFETY_LIMIT: u64 = 10_000;

enum Button {
    Append(u64),
    Multiply(u64),
    Divide(u64),
    Replace(String, String),
    Oct,
    Bksp,
}

impl Button {
    fn parse(text: &str) -> Button {
        let inner = text.trim_start_matches('[').trim_end_matches(']');

        if inner == "oct" {
            Button::Oct
        } else if inner == "bksp" {
            Button::Bksp
        } else if let Some(n) = inner.strip_prefix('*') {
            Button::Multiply(n.parse().unwrap())
        } else if let Some(n) = inner.strip_prefix('/') {
            Button::Divide(n.parse().unwrap())
        } else if let Some((from, to)) = inner.split_once("->") {
            Button::Replace(from.to_string(), to.to_string())
        } else {
            Button::Append(inner.parse().unwrap())
        }
    }

    fn press(&self, cur: u64) -> u64 {
        match self {
            Button::Append(add) => format!("{cur}{add}").parse().unwrap(),
            Button::Multiply(multiplier) => cur * multiplier,
            Button::Divide(divider) => cur / divider,
            Button::Replace(from, to) => cur.to_string().replace(from, to).parse().unwrap(),
            Button::Oct => format!("{cur:o}").parse().unwrap(),
            Button::Bksp => cur / 10,
        }
    }
}

fn parse_buttons(input: &str) -> Vec<Button> {
    input.split_whitespace().map(Button::parse).collect()
}

fn part1(input: &str) -> u64 {
    let buttons = parse_buttons(input);

    let mut seen = HashSet::from([0]);
    let mut current = vec![0];

    for _ in 0..NUM_PRESSES {
        let mut fresh = vec![];
        for &value in &current {
            for button in &buttons {
                let next = button.press(value);
                if seen.insert(next) {
                    fresh.push(next);
                }
            }
        }
        current = fresh;
    }

    seen.iter().sum()
}

fn part2(input: &str) -> u64 {
    let buttons = parse_buttons(input);

    let mut seen = HashSet::from([0]);
    let mut todo = vec![0];
    let mut total = 0;

    while let Some(value) = todo.pop() {
        total += value;
        for button in &buttons {
            let next = button.press(value);
            if next < SAFETY_LIMIT && seen.insert(next) {
                todo.push(next);
            }
        }
    }

    total
}

aoc::main!(part1, part2);

#[cfg(test)]
mod tests {
    use super::*;

    const EXAMPLE: &str = "[9] [*9] [/2] [1->9] [oct] [bksp]";

    #[test]
    fn buttons() {
        assert_eq!(Button::parse("[3]").press(0), 3);
        assert_eq!(Button::parse("[3]").press(3), 33);
        assert_eq!(Button::parse("[*11]").press(123), 1353);
        assert_eq!(Button::parse("[/7]").press(118), 16);
        assert_eq!(Button::parse("[1->8]").press(101), 808);
        assert_eq!(Button::parse("[0->8]").press(0), 8);
        assert_eq!(Button::parse("[oct]").press(123), 173);
        assert_eq!(Button::parse("[bksp]").press(26), 2);
        assert_eq!(Button::parse("[bksp]").press(2), 0);
    }

    #[test]
    fn part1_example() {
        assert_eq!(part1(EXAMPLE), 4268);
    }

    #[test]
    fn part2_example() {
        assert_eq!(part2(EXAMPLE), 35332647);
    }
}
