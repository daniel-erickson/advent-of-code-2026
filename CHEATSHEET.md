# Rust for Advent of Code: a cheat sheet for TypeScript brains

Everything here works in a day file that starts with `use aoc::prelude::*;`.
Where there's a JavaScript equivalent it's in the comment on the right.

- [1. The five things that differ from TypeScript](#1-the-five-things-that-differ-from-typescript)
- [2. Parsing the input](#2-parsing-the-input)
- [3. Strings and characters](#3-strings-and-characters)
- [4. Vec: the array](#4-vec-the-array)
- [5. Array methods, JS to Rust](#5-array-methods-js-to-rust)
- [6. Itertools extras](#6-itertools-extras)
- [7. Sorting, min, max, top N](#7-sorting-min-max-top-n)
- [8. Maps, sets and other collections](#8-maps-sets-and-other-collections)
- [9. Numbers](#9-numbers)
- [10. Control flow](#10-control-flow)
- [11. Option: Rust's null](#11-option-rusts-null)
- [12. Structs and enums](#12-structs-and-enums)
- [13. Grids and positions](#13-grids-and-positions)
- [14. Path finding](#14-path-finding)
- [15. Recipes](#15-recipes)
- [16. Compiler errors you will hit](#16-compiler-errors-you-will-hit)
- [17. Debugging](#17-debugging)

## 1. The five things that differ from TypeScript

**Variables are constant unless you say `mut`.**

```rust
let x = 5;                     // const x = 5
let mut y = 5;                 // let y = 5
y += 1;
let v = vec![1, 2, 3];         // an array you can grow: Vec<i32>
let pair = (1, "a");           // a tuple: pair.0, pair.1
let (n, name) = pair;          // const [n, name] = pair
```

**A value has one owner. You lend it with `&`, or copy it with `.clone()`.**
Numbers, `bool`, `char` and `Pos` copy themselves automatically; `Vec`, `String` and maps don't.

```rust
let v: Vec<i64> = vec![3, 9, 2];
let total: i64 = v.iter().sum();     // .iter() only borrows v, so v is still usable
let copy = v.clone();                // a real, independent copy
let moved = v;                       // v has moved; using `v` after this won't compile
fn total_of(list: &[i64]) -> i64 {   // take `&[T]` to read a list without owning it
    list.iter().sum()
}
let again = total_of(&moved);        // lend it with &
```

**Iterating a `Vec<i64>` gives you references (`&i64`), not numbers.** This is the source of
most `&` and `*` noise. Three ways to deal with it:

```rust
let v: Vec<i64> = vec![3, 9, 2];
v.iter().map(|x| x * 2).collect_vec();              // arithmetic on a reference just works
v.iter().map(|&x| x * 2).collect_vec();             // |&x| unwraps the reference in the pattern
v.iter().copied().map(|x| x * 2).collect_vec();     // .copied() turns the whole stream into plain numbers
// filter, find, take_while and skip_while get a reference to the item, so one more &:
v.iter().filter(|&&x| x > 2).collect_vec();
v.iter().copied().filter(|&x| x > 2).collect_vec();
```

**Iterator chains do nothing until something consumes them**, and you say what to build at the end:
`.collect_vec()`, `.collect::<HashSet<_>>()`, `.sum::<i64>()`, `.count()`, `.max()`.

**No implicit conversions.** `i64`, `usize`, `u32` don't mix; convert with `as`. Indexes are always `usize`.

```rust
let v: Vec<i64> = vec![3, 9, 2];
let i: i64 = 1;
let item = v[i as usize];            // v[i] alone won't compile
let len = v.len() as i64;            // .len() is a usize
```

The last line of a function, without a semicolon, is its return value. `if`, `match` and blocks are
expressions too, so there's no ternary: `let size = if n > 3 { "big" } else { "small" };`.

## 2. Parsing the input

### The repo's helpers

```rust
let nums: Vec<i64> = ints(input);                  // every integer anywhere in the text
let unsigned: Vec<u32> = uints(input);             // same, but '-' is never a minus sign
let per_line: Vec<Vec<i64>> = rows(input);         // the integers on each line
let cols: Vec<Vec<i64>> = columns(input);          // cols[0] is the first column, cols[1] the second
let list: Vec<u32> = csv(input);                   // "1,2,3"
let words: Vec<String> = fields(input);            // whitespace separated
let values: Vec<i64> = parse_lines(input);         // one value per line
let sections: Vec<&str> = blocks(input);           // parts separated by a blank line
let cells: Vec<Vec<&str>> = table(input, ": ");    // every line split on a separator
let ds: Vec<u32> = digits(input);                  // "a1b2" -> [1, 2]
let grid = Grid::parse(input);                     // a 2D grid of bytes, see section 13
```

`ints` treats `-` as a minus sign unless it directly follows a digit, so `"x=-3"` gives `-3` but
`"3-7"` gives `3, 7`.

### By hand

```rust
for line in input.lines() {                                 // input.split("\n")
    let (name, rest) = line.split_once(": ").unwrap();      // const [name, rest] = line.split(": ")
    let parts: Vec<&str> = rest.split(", ").collect();      // rest.split(", ")
    let n: i64 = parts[0].parse().unwrap();                 // Number(parts[0])
    let words = line.split_whitespace().collect_vec();      // line.trim().split(/\s+/)
    let id = name.strip_prefix("Game ").unwrap();           // name.replace("Game ", "")
}
```

### Unpacking a known shape

```rust
let line = "move 3 from 1 to 7";
let [count, from, to] = ints::<usize>(line)[..] else { panic!("bad line: {line}") };

let (lo, hi) = "5-9".split_once('-').unwrap();
let (lo, hi): (i64, i64) = (lo.parse().unwrap(), hi.parse().unwrap());

let (x, y) = ints::<i64>("p=3,-4").into_iter().collect_tuple().unwrap();   // x = 3, y = -4
```

### Two sections separated by a blank line

```rust
let sections = blocks(input);
let rules = rows::<i64>(sections[0]);
let updates = rows::<i64>(sections[1]);
```

There's no regex crate installed. `ints`, `split_once` and `strip_prefix` cover nearly every puzzle;
`cargo add regex` if you want one.

## 3. Strings and characters

`&str` is a borrowed piece of text (what the input is). `String` is one you own and can grow.
`"literal"` is a `&str`; `.to_string()` makes a `String`; `&my_string` lends it back as a `&str`.

```rust
let s = "hello world";
s.len();                                // s.length (counts bytes; same thing for ASCII)
s.is_empty();                           // s === ""
s.chars().collect_vec();                // [...s]  -> Vec<char>
s.chars().nth(4);                       // s[4]    -> Some('o'). Slow: walks from the start
s.as_bytes()[4];                        // s.charCodeAt(4) -> b'o'. Fast. `s[4]` doesn't compile
&s[0..5];                               // s.slice(0, 5)
s.contains("lo");                       // s.includes("lo")
s.starts_with("he");                    // s.startsWith("he")
s.find("wor");                          // s.indexOf("wor") -> Some(6), or None
s.replace("l", "L");                    // s.replaceAll("l", "L")
s.to_uppercase();                       // s.toUpperCase()
s.trim();                               // s.trim()
s.split(' ').collect_vec();             // s.split(" ")
s.chars().rev().collect::<String>();    // [...s].reverse().join("")
s.repeat(3);                            // s.repeat(3)
s.chars().filter(|c| "aeiou".contains(*c)).count();   // count the vowels
```

For puzzle input, working in bytes (`u8`, written `b'x'`) is usually simplest: they index in
constant time and do arithmetic.

```rust
let c = 'a';
let b = b'7';
c.is_ascii_digit();                     // also is_alphabetic, is_uppercase, is_whitespace
c.to_digit(10);                         // Some(n) for '0'..='9', otherwise None
(b - b'0') as u32;                      // digit byte to number: 7
(c as u8 - b'a') as usize;              // letter to 0..26, for indexing an array
(b'a' + 3) as char;                     // and back: 'd'
c.to_ascii_uppercase();                 // 'A'
```

Building strings:

```rust
let mut out = String::new();
out.push('x');                                          // one char
out.push_str("yz");                                     // a &str
let msg = format!("{}-{}", 1, 2);                       // `${a}-${b}`
let joined = ["a", "b"].join(",");                      // arr.join(",")
let nums_joined = [1, 2, 3].iter().join(",");           // Itertools: join anything printable
let padded = format!("{:>5}|{:05}|{:.2}", 42, 42, 1.23456);   // "   42|00042|1.23"
```

## 4. Vec: the array

```rust
let mut v: Vec<i64> = Vec::new();               // []
let zeros = vec![0; 10];                        // Array(10).fill(0)
let table2d = vec![vec![false; 5]; 3];          // 3 rows of 5
let range = (0..5).collect_vec();               // [0, 1, 2, 3, 4]
let squares = (1..=5).map(|i| i * i).collect_vec();   // Array.from({ length: 5 }, (_, i) => (i + 1) ** 2)

v.push(4);                                      // v.push(4)
v.extend([1, 2, 3]);                            // v.push(...other)
v.pop();                                        // v.pop()  -> Option
v.insert(0, 9);                                 // v.unshift(9), or splice in at any index
v.remove(0);                                    // v.shift(). Slow on long lists: use a VecDeque
v.len();                                        // v.length
v.is_empty();                                   // v.length === 0
v[0];                                           // v[0]. Panics if out of range
v.get(10);                                      // v[10] -> None instead of panicking
v.first();                                      // v.at(0)  -> Option
v.last();                                       // v.at(-1) -> Option
&v[1..3];                                       // v.slice(1, 3)
&v[1..];                                        // v.slice(1)
&v[..2];                                        // v.slice(0, 2)
v.contains(&2);                                 // v.includes(2)
v.swap(0, 1);                                   // swap two elements
v.reverse();                                    // v.reverse()
v.rotate_left(1);                               // v.push(v.shift())
v.retain(|&x| x > 1);                           // v = v.filter(x => x > 1), in place
v.dedup();                                      // drop consecutive repeats (sort first to drop all)
v.truncate(2);                                  // v.length = 2
v.clear();                                      // v.length = 0
```

Slices (`&v[a..b]`, type `&[T]`) are views into a `Vec`, not copies. They have the same read methods,
plus a few that return more slices:

```rust
let v = vec![3, 9, 2, 9, 4, 1];
v.windows(2).filter(|w| w[0] < w[1]).count();   // overlapping pairs: how many increases
v.chunks(3).map(|c| c.iter().sum::<i32>()).collect_vec();   // groups of three
v.split(|&x| x == 2).collect_vec();             // [[3, 9], [9, 4, 1]]
v.iter().rev().collect_vec();                   // reversed copy
```

## 5. Array methods, JS to Rust

```rust
let v: Vec<i64> = vec![3, 9, 2, 9, 4];

v.iter().map(|x| x * 2).collect_vec();                    // v.map(x => x * 2)
v.iter().filter(|&&x| x > 3).collect_vec();               // v.filter(x => x > 3)
v.iter().fold(0, |acc, x| acc + x);                       // v.reduce((acc, x) => acc + x, 0)
v.iter().sum::<i64>();                                    // v.reduce((a, b) => a + b, 0)
v.iter().product::<i64>();                                // v.reduce((a, b) => a * b, 1)
v.iter().for_each(|x| println!("{x}"));                   // v.forEach(...). A for loop is more usual
v.iter().find(|&&x| x > 3);                               // v.find(x => x > 3)       -> Some(&9)
v.iter().position(|&x| x > 3);                            // v.findIndex(x => x > 3)  -> Some(1)
v.iter().rposition(|&x| x > 3);                           // v.findLastIndex(...)     -> Some(4)
v.iter().any(|&x| x > 8);                                 // v.some(x => x > 8)
v.iter().all(|&x| x > 0);                                 // v.every(x => x > 0)
v.iter().filter(|&&x| x == 9).count();                    // v.filter(x => x === 9).length
v.iter().enumerate().map(|(i, x)| i as i64 * x).collect_vec();   // v.map((x, i) => i * x)
v.iter().rev().collect_vec();                             // [...v].reverse()
v.iter().skip(1).take(2).collect_vec();                   // v.slice(1, 3)
v.iter().step_by(2).collect_vec();                        // every other item
v.iter().take_while(|&&x| x != 2).collect_vec();          // items until the first 2
v.iter().skip_while(|&&x| x != 2).collect_vec();          // items from the first 2 on
v.iter().flat_map(|&x| [x, x]).collect_vec();             // v.flatMap(x => [x, x])
v.iter().filter_map(|&x| (x > 3).then_some(x * 2)).collect_vec();   // filter and map in one pass
v.iter().chain(&[1, 2]).collect_vec();                    // [...v, 1, 2]
v.iter().zip(&v[1..]).map(|(a, b)| b - a).collect_vec();  // pair each item with the next
v.iter().max();                                           // Math.max(...v) -> Option<&i64>
v.iter().min();                                           // Math.min(...v)
v.iter().max_by_key(|&&x| (x - 5).abs());                 // the item furthest from 5
v.iter().last();                                          // v.at(-1)
vec![vec![1, 2], vec![3]].concat();                       // nested.flat()

// running total: [3, 12, 14, 23, 27]
v.iter().scan(0, |total, &x| { *total += x; Some(*total) }).collect_vec();
```

Ranges are iterators too, which replaces most index loops:

```rust
(1..=10).filter(|n| n % 3 == 0).sum::<i64>();             // 3 + 6 + 9
(0..5).map(|i| i * i).collect_vec();
(0..3).flat_map(|y| (0..3).map(move |x| (x, y))).collect_vec();   // every (x, y) in a 3x3 square
```

## 6. Itertools extras

These come from the `Itertools` trait in the prelude and work on any iterator.

```rust
let v: Vec<i64> = vec![3, 9, 2, 9, 4];

v.iter().counts();                                        // {9: 2, 3: 1, 2: 1, 4: 1}
v.iter().counts_by(|&x| x % 2 == 0);                      // {false: 3, true: 2}
v.iter().unique().collect_vec();                          // [3, 9, 2, 4]  ([...new Set(v)])
v.iter().duplicates().collect_vec();                      // [9]
v.iter().all_unique();                                    // false
v.iter().all_equal();                                     // false
v.iter().dedup().collect_vec();                           // drop consecutive repeats
v.iter().dedup_with_count().collect_vec();                // run lengths: [(1, 3), (1, 9), ...]

v.iter().tuple_windows().map(|(a, b)| b - a).collect_vec();          // adjacent pairs: differences
v.iter().tuple_windows::<(_, _, _)>().count();            // adjacent triples
v.iter().tuples::<(_, _)>().collect_vec();                // non-overlapping pairs: (3, 9), (2, 9)
v.iter().collect_tuple::<(_, _, _, _, _)>();              // the whole thing as one tuple, if it fits
v.iter().next_tuple::<(_, _)>();                          // just the first two

v.iter().tuple_combinations::<(_, _)>().filter(|(a, b)| *a + *b == 12).count();   // every pair once
v.iter().combinations(3).count();                         // every group of 3, each as a Vec
v.iter().permutations(2).count();                         // every ordered pair
(0..3).cartesian_product(0..2).collect_vec();             // nested loops: (0,0), (0,1), (1,0), ...
v.iter().powerset().count();                              // every subset

v.iter().sorted().collect_vec();                          // sorted copy
v.iter().sorted_by_key(|&&x| Reverse(x)).collect_vec();   // sorted copy, biggest first
v.iter().minmax().into_option();                          // Some((&2, &9))
v.iter().position_max();                                  // index of the largest (last on ties)
v.iter().position_min();                                  // index of the smallest
v.iter().k_largest(3).collect_vec();                      // top three, biggest first
v.iter().k_smallest(3).collect_vec();                     // bottom three, smallest first
v.iter().join(", ");                                      // v.join(", ")
v.iter().interleave(&[0, 0]).collect_vec();               // 3, 0, 9, 0, 2, 9, 4

// group into a map of key -> list
let by_parity: HashMap<bool, Vec<i64>> = v.iter().map(|&x| (x % 2 == 0, x)).into_group_map();
```

## 7. Sorting, min, max, top N

```rust
let mut v: Vec<i64> = vec![3, 9, 2, 9, 4];

v.sort();                                       // v.sort((a, b) => a - b), in place
v.sort_unstable();                              // the same, a bit faster
v.sort_by_key(|&x| Reverse(x));                 // biggest first
v.sort_by_key(|&x| (x % 2, x));                 // by several things: evens first, then by size
v.sort_by(|a, b| b.cmp(a));                     // with a comparison, like JS
v.binary_search(&4);                            // on a sorted list: Ok(index) or Err(where it'd go)

let top3: i64 = v.iter().sorted().rev().take(3).product();
let (first, second) = v.iter().sorted().rev().next_tuple().unwrap();

// most common values first; ties broken by the value itself
let by_frequency = v.iter().counts().into_iter().sorted_by_key(|&(n, count)| (Reverse(count), n)).collect_vec();
```

In a sort key, wrap any part in `Reverse(...)` to flip just that part. Floats don't sort with
`sort()`: use `v.sort_by(|a, b| a.total_cmp(b))`.

## 8. Maps, sets and other collections

### HashMap

```rust
let mut map: HashMap<&str, i64> = HashMap::new();         // new Map()
map.insert("a", 1);                                       // map.set("a", 1)
map.get("a");                                             // map.get("a") -> Option<&i64>
map["a"];                                                 // same, but panics if missing
map.get("zz").copied().unwrap_or(0);                      // map.get("zz") ?? 0
map.contains_key("a");                                    // map.has("a")
map.remove("a");                                          // map.delete("a")
map.len();                                                // map.size
*map.entry("b").or_insert(0) += 5;                        // map.set("b", (map.get("b") ?? 0) + 5)
for (key, value) in &map {                                // for (const [key, value] of map)
    println!("{key} = {value}");
}
map.keys().collect_vec();                                 // [...map.keys()]
map.values().sum::<i64>();                                // add up the values
map.iter().max_by_key(|&(_, &value)| value);              // the entry with the biggest value
let from_pairs: HashMap<&str, i64> = [("a", 1), ("b", 2)].into_iter().collect();   // new Map([...])

// a map of lists: push onto the list, creating it if needed
let mut lists: HashMap<&str, Vec<i64>> = HashMap::new();
lists.entry("k").or_default().push(3);
```

`entry` is the one to learn: it's "get this key, creating it if it isn't there", and replaces every
`if (!map.has(k)) map.set(k, ...)`.

### HashSet

```rust
let mut seen: HashSet<Pos> = HashSet::new();              // new Set()
let pos = Pos::new(1, 2);
if seen.insert(pos) {                                     // true only the first time: has + add in one
    println!("new");
}
seen.contains(&pos);                                      // seen.has(pos)
seen.len();                                               // seen.size

let a = HashSet::from([1, 2, 3]);
let b = HashSet::from([2, 3, 4]);
a.intersection(&b).collect_vec();                         // in both
a.union(&b).collect_vec();                                // in either
a.difference(&b).collect_vec();                           // in a but not b
a.is_subset(&b);
let distinct: HashSet<i64> = vec![1, 1, 2].into_iter().collect();   // new Set(arr)
```

Unlike JS, tuples, `Pos`, strings and `Vec`s all work as keys by value, so `HashSet<(i64, i64)>` just
works with no `` `${x},${y}` `` trick. Hash maps and sets iterate in a random order; sort, or use a
`BTreeMap`, when order matters.

### The rest

```rust
let mut stack = vec![1];                                  // a Vec is a stack
stack.push(2);
stack.pop();

let mut queue = VecDeque::from([1]);                      // a queue with fast both ends
queue.push_back(2);
queue.pop_front();

let mut heap = BinaryHeap::new();                         // priority queue, biggest first
heap.push(Reverse((5, "far")));                           // Reverse makes it smallest first
heap.push(Reverse((2, "near")));
if let Some(Reverse((cost, name))) = heap.pop() {
    println!("{name} costs {cost}");                      // near costs 2
}

let mut ordered = BTreeMap::new();                        // a map kept sorted by key
ordered.insert(3, "c");
ordered.first_key_value();                                // smallest key
ordered.range(2..).next();                                // first entry with key >= 2

let mut fast: FxHashMap<Pos, i64> = FxHashMap::default(); // drop-in faster HashMap; note ::default()
fast.insert(Pos::new(0, 0), 1);
```

## 9. Numbers

Pick `i64` unless you have a reason not to. `usize` is for indexes and lengths. `u8` is a byte.

```rust
let a: i64 = -7;
a.abs();                        // Math.abs(a)
a.pow(2);                       // a ** 2
a.signum();                     // Math.sign(a)
a / 2;                          // -3: integer division, rounds toward zero
a.div_euclid(2);                // -4: Math.floor(a / 2)
a % 3;                          // -1, same as JS
a.rem_euclid(3);                // 2: always positive. Use this for wrapping around
a.min(3);                       // Math.min(a, 3)
a.max(3);                       // Math.max(a, 3)
a.clamp(0, 10);                 // Math.min(Math.max(a, 0), 10)
5u64.abs_diff(9);               // 4: the gap between two numbers without going negative
i64::MAX;                       // a starting value for "smallest so far"
(a as f64).abs().sqrt();        // floats have the Math.* functions as methods
7.9_f64.floor() as i64;         // 7
a.count_ones();                 // set bits
1 << 3;                         // 8
a & 1;                          // bit ops: & | ^ << >>

"42".parse::<i64>().unwrap();   // Number("42")
42.to_string();                 // String(42)
let i: usize = 3;
let n = i as i64;               // convert explicitly whenever types differ
let back = (n + 1) as usize;
```

Two traps:

- **Subtracting from a `usize` below zero panics.** `i - 1` when `i` is 0 crashes. Use `i64` (or `Pos`)
  for coordinates, or `i.checked_sub(1)` which gives `None` instead.
- **Overflow panics rather than wrapping**, in this repo in both debug and release. When you see
  "attempt to multiply with overflow", move up to `i64`, then `i128`.

## 10. Control flow

```rust
let mut v = vec![1, 2, 3];
for i in 0..5 {}                                // for (let i = 0; i < 5; i++)
for i in (0..=5).rev() {}                       // 5 down to 0
for i in (0..10).step_by(2) {}                  // 0, 2, 4, 6, 8
for x in &v {}                                  // for (const x of v). Plain `for x in v` uses v up
for x in &mut v {                               // change items in place
    *x += 1;
}
for (i, x) in v.iter().enumerate() {}           // for (const [i, x] of v.entries())

let mut stack = vec![1, 2];
while let Some(top) = stack.pop() {}            // while (stack.length) { const top = stack.pop() }

let mut n = 0;
let found = loop {                              // while (true), and break can return a value
    n += 7;
    if n % 5 == 0 {
        break n;
    }
};

'rows: for y in 0..3 {                          // labelled loops: break or continue the outer one
    for x in 0..3 {
        if x + y == 3 {
            continue 'rows;
        }
    }
}
```

`match` is `switch` that returns a value, must cover every case, and can pull values apart:

```rust
let n: i64 = 5;
let kind = match n {
    0 => "zero",
    1 | 2 => "small",
    3..=9 => "medium",
    _ if n < 0 => "negative",
    _ => "large",
};

let step = match (n % 2 == 0, n > 3) {
    (true, _) => n / 2,
    (false, true) => n - 1,
    (false, false) => 0,
};
```

Closures are arrow functions: `|x| x + 1` is `x => x + 1`, and `|a, b| { ...; result }` for a body.

## 11. Option: Rust's null

Anything that might not exist returns `Option<T>`: either `Some(value)` or `None`. You have to
unwrap it before using the value.

```rust
let v: Vec<i64> = vec![3, 9, 2];
let maybe: Option<i64> = v.first().copied();

maybe.unwrap();                           // "I know it's there": panics if None
maybe.expect("list was empty");           // the same with a better message
maybe.unwrap_or(0);                       // maybe ?? 0
maybe.map(|x| x + 1);                     // maybe === undefined ? undefined : maybe + 1
maybe.is_some();                          // maybe !== undefined
maybe.filter(|&x| x > 5);                 // keep it only if it passes

if let Some(x) = maybe {                  // if (maybe !== undefined) { ... }
    println!("{x}");
}
let Some(x) = maybe else {                // early exit when it's missing
    return;
};
match maybe {
    Some(x) if x > 5 => println!("big"),
    Some(x) => println!("small"),
    None => println!("nothing"),
}
```

`Result` is the same idea for things that can fail, like `parse`: `.unwrap()` it, or `.ok()` to turn
it into an `Option`. In puzzle code, `unwrap()` everywhere is fine: a panic tells you exactly which
assumption about the input was wrong.

## 12. Structs and enums

```rust
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
struct Robot {
    pos: Pos,
    dir: Pos,
}

impl Robot {
    fn step(&mut self) {
        self.pos += self.dir;
    }
}

let mut robot = Robot { pos: Pos::new(0, 0), dir: UP };
robot.step();
println!("{robot:?}");
```

The `derive` line is what makes a struct printable (`Debug`), copyable (`Clone`, `Copy`), comparable
(`PartialEq`, `Eq`) and usable as a map key or in a set (`Hash`). Leave out `Copy` if it holds a
`Vec` or `String`.

Enums can carry data, which is how you model parsed instructions:

```rust
enum Cmd {
    Forward(i64),
    Turn(char),
}

let cmds = input
    .lines()
    .map(|line| {
        let (word, arg) = line.split_once(' ').unwrap();
        match word {
            "forward" => Cmd::Forward(arg.parse().unwrap()),
            "turn" => Cmd::Turn(arg.chars().next().unwrap()),
            _ => panic!("unknown command {word}"),
        }
    })
    .collect_vec();

for cmd in &cmds {
    match cmd {
        Cmd::Forward(n) => println!("go {n}"),
        Cmd::Turn(c) => println!("turn {c}"),
    }
}
```

## 13. Grids and positions

`Pos` is an `{x, y}` pair of `i64`s. `y` grows downwards, so `UP` is `(0, -1)`.

```rust
let mut pos = Pos::new(2, 3);
let mut dir = UP;                         // UP, RIGHT, DOWN, LEFT
pos += dir;                               // one step
let ahead = pos + dir * 3;                // three steps
dir = dir.turn_right();                   // also turn_left()
pos.manhattan(Pos::ORIGIN);               // |x| + |y|
Pos::from_arrow(b'>');                    // Some(RIGHT); also handles U/R/D/L and N/E/S/W
for d in Pos::DIRS4 {}                    // the four directions; DIRS8 adds diagonals
pos.neighbors4().collect_vec();           // the four positions around pos (may be off any grid)
pos.neighbors8().count();
```

`Grid` is a rectangle of cells indexed by `Pos`. `Grid::parse` gives bytes, so compare with `b'#'`.

```rust
let grid = Grid::parse(input);
let start = grid.find(&b'S').unwrap();            // where the S is
grid[start];                                      // the cell; panics off the grid
grid.get(start + UP);                             // Some(&cell), or None off the grid
grid.in_bounds(start + LEFT);
let (w, h) = (grid.width, grid.height);
grid.find_all(&b'#').count();                     // how many walls
grid.iter().filter(|&(_, &cell)| cell == b'.').count();
for (pos, &cell) in grid.iter() {}                // every cell with its position
for pos in grid.positions() {}                    // just the positions
grid.neighbors4(start).filter(|&p| grid[p] != b'#').count();   // open neighbours, on the grid only
grid.neighbors8(start).filter(|&p| grid[p] == b'@').count();   // including diagonals

let mut copy = grid.clone();
copy[start] = b'.';                               // write a cell
println!("{copy}");                               // draw it

let heights = Grid::parse_with(input, |b| (b - b'0') as u32);   // a grid of digits as numbers
let mut visited = Grid::new(10, 10, false);       // a blank grid
visited[Pos::new(3, 4)] = true;

// everything in a straight line from start, until the edge
let line = (1..).map(|i| start + RIGHT * i).take_while(|&p| grid.in_bounds(p)).collect_vec();
```

`grid.get(pos)` returning `None` off the edge is what removes the bounds checks:

```rust
let grid = Grid::parse(input);
let pos = Pos::new(0, 0);
let is_wall = grid.get(pos + UP) == Some(&b'#');
let open = grid.get(pos + UP).is_some_and(|&c| c != b'#');
```

## 14. Path finding

You describe the moves with a closure; the helpers do the bookkeeping.

```rust
let grid = Grid::parse(input);
let start = grid.find(&b'S').unwrap();
let open = |p: Pos| grid.neighbors4(p).filter(|&n| grid[n] != b'#').collect_vec();

// fewest steps from S to E
let steps = bfs(start, |&p| open(p), |&p| grid[p] == b'E');          // Option<usize>

// steps to every reachable cell (flood fill)
let distances = bfs_all(start, |&p| open(p));                         // map of Pos -> steps
let reachable = distances.len();
let furthest = distances.values().max();

// cheapest route when moves cost different amounts: here a step costs 1 and a turn 1000.
// The state is (position, direction), and each move is (new state, cost).
let cost = dijkstra(
    (start, RIGHT),
    |&(p, d)| {
        [((p + d, d), 1), ((p, d.turn_left()), 1000), ((p, d.turn_right()), 1000)]
            .into_iter()
            .filter(|&((p, _), _)| grid.get(p).is_some_and(|&c| c != b'#'))
            .collect_vec()
    },
    |&(p, _)| grid[p] == b'E',
);                                                                    // Option<u64>
```

The state can be anything hashable: a `Pos`, a tuple like `(Pos, keys_held)`, a number.

## 15. Recipes

**Two columns of numbers.**

```rust
let cols = columns::<i64>(input);
let (left, right) = (&cols[0], &cols[1]);
let total: i64 = left.iter().sorted().zip(right.iter().sorted()).map(|(a, b)| (a - b).abs()).sum();
```

**Sum each blank-line group, take the biggest.**

```rust
let best = blocks(input).iter().map(|block| ints::<i64>(block).iter().sum::<i64>()).max().unwrap();
```

**Count things per key.**

```rust
let mut totals: HashMap<&str, i64> = HashMap::new();
for line in input.lines() {
    let (name, amount) = line.split_once(' ').unwrap();
    *totals.entry(name).or_insert(0) += amount.parse::<i64>().unwrap();
}
```

**Simulate until a position repeats.**

```rust
let grid = Grid::parse(input);
let (mut pos, mut dir) = (grid.find(&b'^').unwrap(), UP);
let mut seen = HashSet::new();
while seen.insert((pos, dir)) {                   // stops the first time a state repeats
    match grid.get(pos + dir) {
        Some(b'#') => dir = dir.turn_right(),
        Some(_) => pos += dir,
        None => break,                            // walked off the grid
    }
}
let visited = seen.iter().map(|&(p, _)| p).unique().count();
```

**Memoised recursion** (the "it's too slow, cache it" part 2). Pass the cache in as `&mut`.

```rust
fn ways(n: u64, steps: u32, memo: &mut HashMap<(u64, u32), u64>) -> u64 {
    if steps == 0 {
        return 1;
    }
    if let Some(&hit) = memo.get(&(n, steps)) {
        return hit;
    }
    let result = if n % 2 == 0 { ways(n / 2, steps - 1, memo) } else { ways(n * 3, steps - 1, memo) + ways(n + 1, steps - 1, memo) };
    memo.insert((n, steps), result);
    result
}
let answer = ways(7, 25, &mut HashMap::new());
```

**Merge overlapping ranges.**

```rust
let mut ranges: Vec<(i64, i64)> = input.lines().map(|line| ints::<i64>(line).into_iter().collect_tuple().unwrap()).collect();
ranges.sort();
let mut merged: Vec<(i64, i64)> = Vec::new();
for (lo, hi) in ranges {
    match merged.last_mut() {
        Some(last) if lo <= last.1 + 1 => last.1 = last.1.max(hi),
        _ => merged.push((lo, hi)),
    }
}
let covered: i64 = merged.iter().map(|(lo, hi)| hi - lo + 1).sum();
```

**Find a cycle, then skip ahead** (the "now do it a billion times" part 2).

```rust
let mut state: Vec<i64> = ints(input);
let mut first_seen: HashMap<Vec<i64>, usize> = HashMap::new();
let mut step = 0;
while !first_seen.contains_key(&state) {
    first_seen.insert(state.clone(), step);
    state.rotate_left(1);                         // whatever one round of the puzzle does
    step += 1;
}
let cycle_length = step - first_seen[&state];
let remaining = (1_000_000_000 - step) % cycle_length;   // only this many more rounds matter
```

**Try every pair / every combination.**

```rust
let nums: Vec<i64> = ints(input);
let pair = nums.iter().tuple_combinations().find(|&(a, b)| a + b == 2020).map(|(a, b)| a * b);
let triple = nums.iter().combinations(3).find(|c| c.iter().copied().sum::<i64>() == 2020);
```

**Changing a collection while looping over it.** Rust won't let you; take what you need first.

```rust
let mut scores: HashMap<&str, i64> = HashMap::from([("a", 1), ("b", 2)]);
for value in scores.values_mut() {                // change values in place
    *value *= 2;
}
let keys = scores.keys().copied().collect_vec();  // or snapshot the keys, then edit freely
for key in keys {
    if scores[key] > 2 {
        scores.remove(key);
    }
}

let mut v = vec![1, 2, 3];
let first = v[0];                                 // copy the value out before changing v
v.push(first);
```

## 16. Compiler errors you will hit

| The compiler says | What it means | Fix |
| --- | --- | --- |
| `mismatched types: expected i64, found ()` | The function's last line ends in `;` so nothing is returned | Remove the final semicolon |
| `mismatched types: expected usize, found i64` | Indexing or mixing integer types | `v[i as usize]`, `v.len() as i64` |
| `type annotations needed` | `collect()`, `sum()` or `parse()` can't tell what to produce | `collect_vec()`, `.sum::<i64>()`, `.parse::<i64>()`, or a type on the `let` |
| `borrow of moved value` | You used a `Vec`/`String` after giving it away (`for x in v`, `let b = a`, passing it to a function) | Borrow instead (`for x in &v`, `f(&v)`), or `.clone()` |
| `cannot borrow as mutable` | The variable isn't declared `mut` | `let mut` |
| `cannot borrow ... as mutable because it is also borrowed as immutable` | Changing a collection while still holding a reference into it | Copy the value out first, or collect what you're looping over |
| `can't compare &i64 with i64` / `expected &i64, found integer` | A reference where a number is wanted, or the reverse | Add `*`, use `\|&x\|` in the closure, or `.copied()` on the iterator |
| `no method named ... found for struct Vec` | Iterator methods need an iterator | Add `.iter()` first |
| `the trait Ord is not implemented for f64` | Floats can't be sorted or `max`ed directly | `sort_by(\|a, b\| a.total_cmp(b))`, `max_by(...)` |
| `non-exhaustive patterns` | A `match` doesn't cover every case | Add the missing case, or `_ => ...` |
| `temporary value dropped while borrowed` | A chain borrows something that only lives for one line | Put the first half in its own `let` |
| `attempt to subtract with overflow` (at run time) | A `usize` went below zero, or a number got too big | Use `i64`, or a bigger type |
| `index out of bounds` (at run time) | Off the end of a `Vec` | `.get(i)` returns an `Option` instead |

The compiler's own suggestion (the `help:` line) is right most of the time; read it before anything else.

## 17. Debugging

```rust
let v = vec![3, 9, 2];
let pos = Pos::new(1, 2);
dbg!(&v);                                   // prints file, line, the expression and its value
dbg!(pos, v.len());
println!("{v:?}");                          // {:?} prints anything that derives Debug
println!("{v:#?}");                         // {:#?} pretty-prints it over several lines
println!("{pos:?} after {} steps", 12);
let checked = dbg!(v.iter().sum::<i32>()) * 2;   // dbg! passes its value through, so wrap any expression
assert_eq!(v.len(), 3, "expected three numbers");
```

| Command | Use |
| --- | --- |
| `just example 1` | Run on `example.txt` and see your prints |
| `just watch 1` | Re-run the tests on every save |
| `just test 1 -- --nocapture` | Show prints from passing tests too |
| `just run 1 -p 2` | Run only part 2 on the real input |
| `cargo doc --open` | Browsable docs for the `aoc` helpers and every dependency |

For looking things up: the standard library docs for [`Iterator`](https://doc.rust-lang.org/std/iter/trait.Iterator.html),
[`slice`](https://doc.rust-lang.org/std/primitive.slice.html), [`str`](https://doc.rust-lang.org/std/primitive.str.html)
and [`HashMap`](https://doc.rust-lang.org/std/collections/struct.HashMap.html), plus
[`Itertools`](https://docs.rs/itertools/latest/itertools/trait.Itertools.html), cover nearly everything on this page.
