set export

year := "2026"

# The puzzle day right now in AoC's timezone, used when a recipe isn't given a day.
today := `TZ=America/New_York date +%-d`

# Shell preamble: turns $day (1, 01, 7...) into $n=7, $bin=day07, $dir=src/bin/day07.
ident := 'set -euo pipefail; n=$((10#$day)); bin=$(printf "day%02d" "$n"); dir="src/bin/$bin"'
exists := '[ -f "$dir/main.rs" ] || { echo "$dir does not exist. Create it with: just new $n" >&2; exit 1; }'

[private]
default:
    @just --list --unsorted

# Download the day's input and puzzle text (skipped if the input is already there)
get day=today:
    #!/usr/bin/env bash
    {{ident}}; {{exists}}
    [ -s "$dir/input.txt" ] && exit 0
    aoc download --year {{year}} --day "$n" --overwrite \
        --input-file "$dir/input.txt" --puzzle-file "$dir/puzzle.md"

# Print the puzzle description in the terminal
read day=today:
    #!/usr/bin/env bash
    {{ident}}
    aoc read --year {{year}} --day "$n"

# Run both parts on the real input (extra args go to the runner, e.g. `just run 3 -p 2`)
run day=today *args: (get day)
    #!/usr/bin/env bash
    {{ident}}; {{exists}}
    cargo run -q --bin "$bin" -- {{args}}

# Run both parts on example.txt
example day=today *args:
    #!/usr/bin/env bash
    {{ident}}; {{exists}}
    cargo run -q --bin "$bin" -- --example {{args}}

# Run the day's tests (extra args go to cargo test, e.g. `just test 3 part2`)
test day=today *args:
    #!/usr/bin/env bash
    {{ident}}; {{exists}}
    cargo test -q --bin "$bin" {{args}}

# Re-run the day's tests on every save
watch day=today:
    #!/usr/bin/env bash
    {{ident}}; {{exists}}
    bacon test -- --bin "$bin"

# Run both parts on the real input with full optimisation
release day=today *args: (get day)
    #!/usr/bin/env bash
    {{ident}}; {{exists}}
    cargo run -q --release --bin "$bin" -- {{args}}

# Submit the answer for a part (1 or 2), then refresh puzzle.md so it includes part 2
submit part day=today: (get day)
    #!/usr/bin/env bash
    {{ident}}; {{exists}}
    answer=$(cargo run -q --release --bin "$bin" -- --answer "$part")
    if [ -z "$answer" ] || [ "$answer" = 0 ]; then
        echo "Part $part answered '$answer', which looks unsolved. Not submitting." >&2
        exit 1
    fi
    echo "Submitting $answer for day $n part $part"
    aoc submit --year {{year}} --day "$n" "$part" "$answer"
    aoc download --quiet --year {{year}} --day "$n" --overwrite --puzzle-only --puzzle-file "$dir/puzzle.md" || true

# Run every day that has an input, optimised
all:
    #!/usr/bin/env bash
    set -euo pipefail
    cargo build -q --release --bins
    for input in src/bin/day*/input.txt; do
        [ -s "$input" ] || continue
        cargo run -q --release --bin "$(basename "$(dirname "$input")")"
    done

# Run every test: the library's and every day's
test-all:
    cargo test -q

# Format and lint everything
lint:
    cargo fmt
    cargo clippy --all-targets -- -D warnings

# Show the calendar and stars collected
calendar:
    aoc calendar --year {{year}}

# Create a day's folder from template/ (days 1-12 already exist)
new day:
    #!/usr/bin/env bash
    {{ident}}
    [ -e "$dir/main.rs" ] && { echo "$dir already exists" >&2; exit 1; }
    mkdir -p "$dir"
    cp template/main.rs "$dir/main.rs"
    touch "$dir/example.txt"
    echo "Created $dir"
