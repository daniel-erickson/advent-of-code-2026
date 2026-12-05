//! Input parsing helpers. They panic with a clear message on malformed input,
//! which is what you want for a puzzle.

use std::fmt::Debug;
use std::str::FromStr;

fn parse_one<T: FromStr>(text: &str) -> T
where
    T::Err: Debug,
{
    text.parse().unwrap_or_else(|err| panic!("can't parse {text:?}: {err:?}"))
}

fn scan<T: FromStr>(text: &str, signed: bool) -> Vec<T>
where
    T::Err: Debug,
{
    let bytes = text.as_bytes();
    let mut found = Vec::new();
    let mut i = 0;
    while i < bytes.len() {
        if !bytes[i].is_ascii_digit() {
            i += 1;
            continue;
        }
        let mut start = i;
        // A '-' is a sign unless it directly follows a digit ("3-7" is a range).
        if signed && i > 0 && bytes[i - 1] == b'-' && !(i > 1 && bytes[i - 2].is_ascii_digit()) {
            start = i - 1;
        }
        while i < bytes.len() && bytes[i].is_ascii_digit() {
            i += 1;
        }
        found.push(parse_one(&text[start..i]));
    }
    found
}

/// Every integer in the text, ignoring whatever is between them.
///
/// `"p=3,-4 v=-1,2"` gives `[3, -4, -1, 2]`. A `-` directly after a digit is
/// treated as a separator, so `"3-7"` gives `[3, 7]`.
pub fn ints<T: FromStr>(text: &str) -> Vec<T>
where
    T::Err: Debug,
{
    scan(text, true)
}

/// Every run of digits in the text as an unsigned number; `-` is never a sign.
pub fn uints<T: FromStr>(text: &str) -> Vec<T>
where
    T::Err: Debug,
{
    scan(text, false)
}

/// The integers on each line: one inner `Vec` per line.
pub fn rows<T: FromStr>(text: &str) -> Vec<Vec<T>>
where
    T::Err: Debug,
{
    text.lines().map(ints).collect()
}

/// The integers of a column-aligned input, one inner `Vec` per column.
///
/// Panics if the lines don't all hold the same number of integers.
pub fn columns<T: FromStr>(text: &str) -> Vec<Vec<T>>
where
    T::Err: Debug,
{
    let mut columns: Vec<Vec<T>> = Vec::new();
    for (number, row) in rows(text).into_iter().enumerate() {
        if number == 0 {
            columns.resize_with(row.len(), Vec::new);
        }
        assert_eq!(row.len(), columns.len(), "line {} has a different number of columns", number + 1);
        for (column, value) in columns.iter_mut().zip(row) {
            column.push(value);
        }
    }
    columns
}

/// Each non-empty line parsed as a `T`.
pub fn parse_lines<T: FromStr>(text: &str) -> Vec<T>
where
    T::Err: Debug,
{
    text.lines().map(str::trim).filter(|line| !line.is_empty()).map(parse_one).collect()
}

/// Comma-separated values parsed as `T`. Newlines also separate, so this
/// reads both a one-line list and a multi-line CSV as one flat `Vec`.
pub fn csv<T: FromStr>(text: &str) -> Vec<T>
where
    T::Err: Debug,
{
    text.split([',', '\n']).map(str::trim).filter(|field| !field.is_empty()).map(parse_one).collect()
}

/// Whitespace-separated values parsed as `T`.
pub fn fields<T: FromStr>(text: &str) -> Vec<T>
where
    T::Err: Debug,
{
    text.split_whitespace().map(parse_one).collect()
}

/// Splits every line on `separator` into trimmed fields: `table(input, ",")`
/// for CSV, `table(input, ": ")`, `table(input, " -> ")` and so on.
pub fn table<'a>(text: &'a str, separator: &str) -> Vec<Vec<&'a str>> {
    text.lines()
        .filter(|line| !line.trim().is_empty())
        .map(|line| line.split(separator).map(str::trim).collect())
        .collect()
}

/// The sections of an input separated by blank lines.
pub fn blocks(text: &str) -> Vec<&str> {
    text.split("\n\n").map(|block| block.trim_matches('\n')).filter(|block| !block.is_empty()).collect()
}

/// Every decimal digit in the text as a number, ignoring everything else.
pub fn digits(text: &str) -> Vec<u32> {
    text.chars().filter_map(|c| c.to_digit(10)).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ints_handles_signs_and_ranges() {
        assert_eq!(ints::<i64>("p=3,-4 v=-1,2"), [3, -4, -1, 2]);
        assert_eq!(ints::<i64>("3-7,10-12"), [3, 7, 10, 12]);
        assert_eq!(ints::<i64>("-5 - 6 x-7"), [-5, 6, -7]);
        assert_eq!(ints::<i64>("no numbers"), [] as [i64; 0]);
    }

    #[test]
    fn uints_ignores_minus() {
        assert_eq!(uints::<u32>("a-1 b-22"), [1, 22]);
    }

    #[test]
    fn rows_and_columns() {
        let text = "3   4\n4   3\n2   5";
        assert_eq!(rows::<u32>(text), [[3, 4], [4, 3], [2, 5]]);
        assert_eq!(columns::<u32>(text), [[3, 4, 2], [4, 3, 5]]);
    }

    #[test]
    fn separated_values() {
        assert_eq!(csv::<i32>("1, -2,3\n4,5\n"), [1, -2, 3, 4, 5]);
        assert_eq!(csv::<String>("ab,cd"), ["ab", "cd"]);
        assert_eq!(fields::<u8>(" 1  2\t3\n4 "), [1, 2, 3, 4]);
        assert_eq!(parse_lines::<i32>("10\n-20\n\n30\n"), [10, -20, 30]);
        assert_eq!(table("a: 1 2\nb: 3\n", ": "), [["a", "1 2"], ["b", "3"]]);
    }

    #[test]
    fn blocks_split_on_blank_lines() {
        assert_eq!(blocks("a\nb\n\nc\n\n\nd\n"), ["a\nb", "c", "d"]);
    }

    #[test]
    fn digits_of_text() {
        assert_eq!(digits("a1b2\n30"), [1, 2, 3, 0]);
    }
}
