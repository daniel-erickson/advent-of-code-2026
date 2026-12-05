set export
set positional-arguments

year := "2026"

# Which language the recipes run: rust or ts. Set per command with `just ts run 1`,
# or for a whole terminal session with `export AOC_LANG=ts`.
lang := env("AOC_LANG", "rust")

# The puzzle day right now in AoC's timezone, used when a recipe isn't given a day.
today := `TZ=America/New_York date +%-d`

# Shell preamble: turns $day (1, 01, 7...) into $n=7, $bin=day07, $dir=src/day07,
# and $lang into "rust" or "ts" with $main naming that language's solution file.
ident := '''
    set -euo pipefail
    n=$((10#$day)); bin=$(printf "day%02d" "$n"); dir="src/$bin"
    case "$lang" in
        rust|rs) lang=rust; main="$dir/main.rs" ;;
        ts|typescript) lang=ts; main="$dir/main.ts" ;;
        *) echo "unknown lang '$lang': use rust or ts" >&2; exit 1 ;;
    esac
'''
exists := '[ -f "$main" ] || { echo "$main does not exist. Create it with: just new $n" >&2; exit 1; }'

[private]
default:
    @just --list --unsorted

# Run any recipe against the TypeScript solutions: `just ts run 1`, `just ts watch`
ts *recipe:
    @just lang=ts "$@"

# Run any recipe against the Rust solutions (the default unless AOC_LANG says otherwise)
rs *recipe:
    @just lang=rust "$@"

# Download the day's input and puzzle text (skipped if the input is already there)
get day=today:
    #!/usr/bin/env bash
    {{ident}}
    [ -d "$dir" ] || { echo "$dir does not exist. Create it with: just new $n" >&2; exit 1; }
    [ -s "$dir/input.txt" ] && exit 0
    aoc download --year {{year}} --day "$n" --overwrite \
        --input-file "$dir/input.txt" --puzzle-file "$dir/puzzle.md"

# Re-download puzzle.md, e.g. to pick up part 2 after solving part 1 on the website
puzzle day=today:
    #!/usr/bin/env bash
    {{ident}}
    aoc download --year {{year}} --day "$n" --overwrite --puzzle-only --puzzle-file "$dir/puzzle.md"

# Print the puzzle description in the terminal
read day=today:
    #!/usr/bin/env bash
    {{ident}}
    aoc read --year {{year}} --day "$n"

# Run both parts on the real input (extra args go to the runner, e.g. `just run 3 -p 2`)
run day=today *args: (get day)
    #!/usr/bin/env bash
    {{ident}}
    {{exists}}
    if [ "$lang" = ts ]; then bun "$main" "${@:2}"; else cargo run -q --bin "$bin" -- "${@:2}"; fi

# Run both parts on example.txt
example day=today *args:
    #!/usr/bin/env bash
    {{ident}}
    {{exists}}
    if [ "$lang" = ts ]; then bun "$main" --example "${@:2}"; else cargo run -q --bin "$bin" -- --example "${@:2}"; fi

# Run the day's tests (extra args go to `cargo test` or `bun test`)
test day=today *args:
    #!/usr/bin/env bash
    {{ident}}
    {{exists}}
    if [ "$lang" = ts ]; then bun test "./$dir/" "${@:2}"; else cargo test -q --bin "$bin" "${@:2}"; fi

# Re-run the day's tests on every save
watch day=today:
    #!/usr/bin/env bash
    {{ident}}
    {{exists}}
    if [ "$lang" = ts ]; then bun test --watch "./$dir/"; else bacon test -- --bin "$bin"; fi

# Run both parts on the real input with full optimisation (same as `run` for TypeScript)
release day=today *args: (get day)
    #!/usr/bin/env bash
    {{ident}}
    {{exists}}
    if [ "$lang" = ts ]; then bun "$main" "${@:2}"; else cargo run -q --release --bin "$bin" -- "${@:2}"; fi

# Submit the answer for a part (1 or 2), then refresh puzzle.md so it includes part 2
submit part day=today: (get day)
    #!/usr/bin/env bash
    {{ident}}
    {{exists}}
    if [ "$lang" = ts ]; then
        answer=$(bun "$main" --answer "$part")
    else
        answer=$(cargo run -q --release --bin "$bin" -- --answer "$part")
    fi
    if [ -z "$answer" ] || [ "$answer" = 0 ]; then
        echo "Part $part answered '$answer', which looks unsolved. Not submitting." >&2
        exit 1
    fi
    echo "Submitting $answer for day $n part $part ($lang)"
    aoc submit --year {{year}} --day "$n" "$part" "$answer"
    aoc download --quiet --year {{year}} --day "$n" --overwrite --puzzle-only --puzzle-file "$dir/puzzle.md" \
        || echo "Could not refresh $dir/puzzle.md. Run: just puzzle $n" >&2

# Run every day that has an input
all:
    #!/usr/bin/env bash
    day=1
    {{ident}}
    [ "$lang" = ts ] || cargo build -q --release --bins
    for input in src/day*/input.txt; do
        [ -s "$input" ] || continue
        dir=$(dirname "$input")
        if [ "$lang" = ts ]; then bun "$dir/main.ts"; else cargo run -q --release --bin "$(basename "$dir")"; fi
    done

# Run every test in both languages: the libraries' and every day's
test-all:
    cargo test -q
    bun test

# Format and lint the Rust, type-check the TypeScript
lint:
    cargo fmt
    cargo clippy --all-targets -- -D warnings
    bun x tsc --noEmit

# Show the calendar and stars collected
calendar:
    aoc calendar --year {{year}}

# Create a day's folder from template/, or add whichever template files it is missing
new day:
    #!/usr/bin/env bash
    {{ident}}
    mkdir -p "$dir"
    for file in template/*; do
        target="$dir/$(basename "$file")"
        [ -e "$target" ] && continue
        cp "$file" "$target"
        echo "Created $target"
    done
    if ! grep -q "^name = \"$bin\"$" Cargo.toml; then
        printf '\n[[bin]]\nname = "%s"\npath = "%s/main.rs"\n' "$bin" "$dir" >> Cargo.toml
        echo "Added $bin to Cargo.toml"
    fi
