//! Generic graph searches over any hashable state. You supply a closure that
//! lists the states reachable from a state; nothing needs to be built up front.

use std::cmp::Reverse;
use std::collections::{BinaryHeap, VecDeque};
use std::hash::Hash;

use rustc_hash::FxHashMap;

/// Fewest steps from `start` to a state satisfying `goal`, or `None` if
/// there is no route.
///
/// ```
/// use aoc::prelude::*;
/// let grid = Grid::parse("S.#\n..#\n#.E");
/// let steps = bfs(
///     grid.find(&b'S').unwrap(),
///     |&pos| grid.neighbors4(pos).filter(|&next| grid[next] != b'#').collect_vec(),
///     |&pos| grid[pos] == b'E',
/// );
/// assert_eq!(steps, Some(4));
/// ```
pub fn bfs<S, I>(start: S, mut next: impl FnMut(&S) -> I, mut goal: impl FnMut(&S) -> bool) -> Option<usize>
where
    S: Eq + Hash + Clone,
    I: IntoIterator<Item = S>,
{
    let mut steps = FxHashMap::default();
    steps.insert(start.clone(), 0);
    let mut queue = VecDeque::from([(start, 0)]);
    while let Some((state, distance)) = queue.pop_front() {
        if goal(&state) {
            return Some(distance);
        }
        for reached in next(&state) {
            if !steps.contains_key(&reached) {
                steps.insert(reached.clone(), distance + 1);
                queue.push_back((reached, distance + 1));
            }
        }
    }
    None
}

/// The number of steps from `start` to every reachable state (a flood fill).
pub fn bfs_all<S, I>(start: S, mut next: impl FnMut(&S) -> I) -> FxHashMap<S, usize>
where
    S: Eq + Hash + Clone,
    I: IntoIterator<Item = S>,
{
    let mut steps = FxHashMap::default();
    steps.insert(start.clone(), 0);
    let mut queue = VecDeque::from([(start, 0)]);
    while let Some((state, distance)) = queue.pop_front() {
        for reached in next(&state) {
            if !steps.contains_key(&reached) {
                steps.insert(reached.clone(), distance + 1);
                queue.push_back((reached, distance + 1));
            }
        }
    }
    steps
}

/// Lowest total cost from `start` to a state satisfying `goal`, or `None` if
/// there is no route. `next` yields `(state, cost of that move)` pairs.
pub fn dijkstra<S, I>(start: S, mut next: impl FnMut(&S) -> I, mut goal: impl FnMut(&S) -> bool) -> Option<u64>
where
    S: Eq + Hash + Clone,
    I: IntoIterator<Item = (S, u64)>,
{
    // The heap holds indices into `states` so that `S` doesn't need `Ord`.
    let mut states = vec![start.clone()];
    let mut best = FxHashMap::default();
    best.insert(start, 0);
    let mut heap = BinaryHeap::from([(Reverse(0), 0)]);
    while let Some((Reverse(cost), index)) = heap.pop() {
        let state = states[index].clone();
        if cost > best[&state] {
            continue;
        }
        if goal(&state) {
            return Some(cost);
        }
        for (reached, step) in next(&state) {
            let total = cost + step;
            if best.get(&reached).is_none_or(|&known| total < known) {
                best.insert(reached.clone(), total);
                heap.push((Reverse(total), states.len()));
                states.push(reached);
            }
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bfs_counts_steps() {
        let steps = bfs(1u32, |&n| [n * 2, n + 3], |&n| n == 11);
        assert_eq!(steps, Some(3)); // 1 -> 4 -> 8 -> 11
        assert_eq!(bfs(0u32, |_| [], |&n| n == 1), None);
    }

    #[test]
    fn bfs_all_floods() {
        let steps = bfs_all(0u32, |&n| (n < 5).then_some(n + 1));
        assert_eq!(steps.len(), 6);
        assert_eq!(steps[&5], 5);
    }

    #[test]
    fn dijkstra_prefers_cheap_detour() {
        // a -> c directly costs 10; via b costs 1 + 2.
        let edges = |&node: &char| match node {
            'a' => vec![('c', 10), ('b', 1)],
            'b' => vec![('c', 2)],
            _ => vec![],
        };
        assert_eq!(dijkstra('a', edges, |&node| node == 'c'), Some(3));
        assert_eq!(dijkstra('c', edges, |&node| node == 'a'), None);
    }
}
