# Advent of Code 2026

Solutions in Rust or TypeScript, set up so that each day is: open one file, write two functions.
Both languages share the same day folders, inputs, examples and commands.

## One-time setup

Needs [`just`](https://github.com/casey/just) and [`aoc-cli`](https://github.com/scarvalhojr/aoc-cli)
(`cargo install aoc-cli`). For Rust, also [`bacon`](https://dystroy.org/bacon/) (`brew install bacon`).
For TypeScript, [Bun](https://bun.sh) and a one-off `bun install`.

aoc-cli needs your session cookie to download inputs and submit answers. Log in at
adventofcode.com, copy the value of the `session` cookie from your browser's dev tools, and save it:

```sh
echo "<cookie value>" > ~/.adventofcode.session
```

## Daily loop

Every recipe takes a day number and defaults to today's puzzle, so during December you can leave it off.

```sh
just get        # download input.txt and puzzle.md into the day's folder
just read       # or read the puzzle in the terminal
# paste the example into src/dayNN/example.txt, set the expected answer in the test
just watch      # re-runs the day's tests on every save
just run        # both parts on the real input, with timings
just submit 1   # submit part 1; puzzle.md is refreshed with part 2
```

### Choosing a language

The recipes run the Rust solution unless told otherwise. Put `ts` in front of any of them for TypeScript:

```sh
just ts watch       # tests for today's main.ts on every save
just ts run 3       # day 3 in TypeScript
just ts submit 1    # submit part 1 from the TypeScript solution
```

To stay in TypeScript for a whole terminal session, `export AOC_LANG=ts`; then plain `just run` uses
it, and `just rs run` gets you back to Rust for one command. The input, example and puzzle text are
shared, so you can solve a day in one language and redo it in the other without fetching anything again.

Run `just` on its own to list everything. The others worth knowing:

| Command | What it does |
| --- | --- |
| `just example 3` | Run day 3 on `example.txt` instead of the real input |
| `just run 3 -p 2` | Run only part 2 |
| `just run 3 some/file.txt` | Run on any file (`-` reads stdin) |
| `just test 3 part2` | Run day 3's tests matching `part2` (TypeScript: `just ts test 3 -t "part 2"`) |
| `just release 3` | Run with full optimisation (Rust only; the same as `run` for TypeScript) |
| `just all` | Run every day that has an input, optimised |
| `just test-all` | Library tests plus every day's tests, in both languages |
| `just lint` | `cargo fmt`, clippy, and `tsc` type-checking |
| `just new 13` | Create another day from `template/` (or fill in files an existing day is missing) |

The underlying commands work too: `cargo run --bin day03`, `cargo test --bin day03`,
`bun src/day03/main.ts`, `bun test ./src/day03/`.

## Layout

```
src/day01/
  main.rs        the Rust solution and its tests
  main.ts        the TypeScript solution
  main.test.ts   its tests
  example.txt    the example from the puzzle text (read by both languages' tests)
  input.txt      your input (downloaded, not committed)
  puzzle.md      the puzzle text (downloaded, not committed)
src/tools/      the `aoc` library: the Rust half (`lib.rs`, ...) and the TypeScript half (`index.ts`, ...)
template/        what `just new` copies
```

Each day's `main.rs` is listed as a `[[bin]]` in `Cargo.toml`. `just new` adds the entry for a new day.

A day is two functions from the input text to anything printable, plus `aoc::main!(part1, part2);`.
Change the return types freely (`i64`, `String`, ...). The input has its trailing newline trimmed
before your code sees it, in both the runner and the tests.

`just run` and the tests use the dev profile, which here is lightly optimised and panics on integer
overflow. Release builds keep the overflow check too.

## The `aoc` library

[CHEATSHEET.md](CHEATSHEET.md) is the long version: these helpers plus the everyday Rust and
Itertools calls, with their JavaScript equivalents.

`use aoc::prelude::*;` brings in all of this, along with `Itertools`, the std collections and
`FxHashMap` / `FxHashSet`.

| Helper | Use |
| --- | --- |
| `ints(s)`, `uints(s)` | Every integer in a string, ignoring the text around them |
| `rows(s)`, `columns(s)` | The integers per line, or per column |
| `csv(s)`, `fields(s)`, `parse_lines(s)` | Comma-, whitespace- or line-separated values parsed to any `FromStr` type |
| `table(s, sep)` | Each line split into fields on a separator |
| `blocks(s)` | Sections separated by blank lines |
| `digits(s)` | Every digit as a number |
| `Grid` | `Grid::parse(input)`, indexed by `Pos`, with `get`, `find`, `neighbors4/8`, `iter` |
| `Pos`, `UP` / `RIGHT` / `DOWN` / `LEFT` | 2D points and directions with arithmetic, `turn_left/right`, `manhattan` |
| `bfs`, `bfs_all`, `dijkstra` | Shortest paths over any state, given a closure listing the next states |
| `gcd`, `lcm` | |

The parsers are generic over the number type: `ints::<i64>(line)`, or let the binding's type decide.

## The TypeScript `aoc` library

`import { ints, Grid, Pos } from "aoc";` resolves to `src/tools/index.ts`. It mirrors the Rust library and
adds the array helpers JavaScript lacks.

| Helper | Use |
| --- | --- |
| `ints(s)`, `uints(s)`, `bigints(s)` | Every integer in a string, ignoring the text around them |
| `rows(s)`, `columns(s)` | The integers per line, or per column |
| `lines(s)`, `csv(s)`, `fields(s)`, `table(s, sep)`, `blocks(s)`, `digits(s)` | Splitting text; these return strings, so add `.map(Number)` for numbers |
| `Grid` | `Grid.parse(input)`, with `get` (undefined off the grid), `at`, `set`, `find`, `neighbors4/8`, `entries` |
| `Pos`, `UP` / `RIGHT` / `DOWN` / `LEFT` | Immutable 2D points: `add`, `sub`, `scale`, `turnLeft/Right`, `manhattan` |
| `KeyMap`, `KeySet` | A `Map` and `Set` that compare keys by value, so `Pos` and tuples work as keys |
| `bfs`, `bfsAll`, `dijkstra`, `MinHeap` | Shortest paths over any state, given a function listing the next states |
| `sum`, `product`, `min`, `max`, `minBy`, `maxBy` | Totals and extremes |
| `sorted`, `sortedBy` | Sorted copies; numeric by default, and `sortedBy` takes tuple keys like `[-count, n]` |
| `counts`, `unique`, `range`, `zip`, `windows`, `chunks`, `transpose` | Tallying and reshaping |
| `combinations`, `pairs`, `permutations` | Trying every choice |
| `mod`, `gcd`, `lcm` | `mod` never returns a negative, for wrapping around |

A day's `main.ts` exports `part1` and `part2` and ends with `run(import.meta, part1, part2);`, which
only does anything when the file is run directly, so `main.test.ts` can import the two functions.

Two things differ from the Rust side. Numbers are doubles, so answers beyond 2^53 silently lose
precision; switch to `bigint` (`bigints(input)`, `10n ** 20n`) when a puzzle's numbers get that big.
And objects are compared by identity, so use `KeySet<Pos>` rather than `Set<Pos>`.

## Note on inputs

Puzzle inputs and puzzle text are gitignored, as Advent of Code asks that they not be shared.
