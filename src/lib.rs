//! Shared helpers for Advent of Code solutions.
//!
//! Each day lives in `src/bin/dayNN/main.rs` and starts with
//! `use aoc::prelude::*;`, which brings in everything below plus the usual
//! collections and `Itertools`.

pub mod grid;
pub mod math;
pub mod parse;
pub mod pos;
pub mod runner;
pub mod search;

pub mod prelude {
    pub use std::cmp::Reverse;
    pub use std::collections::{BTreeMap, BTreeSet, BinaryHeap, HashMap, HashSet, VecDeque};

    pub use itertools::Itertools;
    pub use rustc_hash::{FxHashMap, FxHashSet};

    pub use crate::grid::Grid;
    pub use crate::math::{gcd, lcm};
    pub use crate::parse::{blocks, columns, csv, digits, fields, ints, parse_lines, rows, table, uints};
    pub use crate::pos::{DOWN, LEFT, Pos, RIGHT, UP};
    pub use crate::search::{bfs, bfs_all, dijkstra};
}

/// Generates `fn main` for a day: `aoc::main!(part1, part2);`
///
/// Each part is a `fn(&str) -> impl Display`. The day's folder is found from
/// the binary name, so the same line works unchanged in every day.
#[macro_export]
macro_rules! main {
    ($part1:expr, $part2:expr) => {
        fn main() {
            $crate::runner::run(env!("CARGO_BIN_NAME"), $part1, $part2);
        }
    };
}
