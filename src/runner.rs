//! The command-line runner behind `aoc::main!`.

use std::fmt::Display;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::exit;
use std::time::Instant;

const USAGE: &str = "\
Usage: cargo run --bin dayNN -- [OPTIONS] [FILE]

  FILE            Input file to use instead of the day's input.txt ('-' for stdin)
  -e, --example   Use the day's example.txt
  -p, --part N    Run only part N (1 or 2)
      --answer N  Print only the answer to part N, nothing else
  -h, --help      Show this help";

enum Source {
    Input,
    Example,
    File(PathBuf),
    Stdin,
}

struct Opts {
    source: Source,
    /// Run only this part.
    part: Option<u8>,
    /// Print the bare answer with no decoration.
    bare: bool,
}

fn parse_args(args: impl Iterator<Item = String>) -> Result<Opts, String> {
    let mut opts = Opts { source: Source::Input, part: None, bare: false };
    let mut args = args;
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "-h" | "--help" => {
                println!("{USAGE}");
                exit(0);
            }
            "-e" | "--example" => opts.source = Source::Example,
            "-p" | "--part" | "--answer" => {
                let value = args.next().ok_or(format!("{arg} needs a part number"))?;
                opts.part = match value.as_str() {
                    "1" => Some(1),
                    "2" => Some(2),
                    _ => return Err(format!("part must be 1 or 2, got '{value}'")),
                };
                opts.bare = arg == "--answer";
            }
            "-" => opts.source = Source::Stdin,
            flag if flag.starts_with('-') => return Err(format!("unknown option '{flag}'")),
            path => opts.source = Source::File(PathBuf::from(path)),
        }
    }
    Ok(opts)
}

fn read(path: &Path, hint: &str) -> Result<String, String> {
    std::fs::read_to_string(path).map_err(|err| format!("can't read {}: {err}{hint}", path.display()))
}

/// Returns the input text and a short label for where it came from.
fn load(source: &Source, bin: &str) -> Result<(String, String), String> {
    let day_dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("src/bin").join(bin);
    let day = bin.trim_start_matches("day").trim_start_matches('0');
    match source {
        Source::Input => {
            let hint = format!("\nFetch it with: just get {day}");
            Ok((read(&day_dir.join("input.txt"), &hint)?, "input.txt".into()))
        }
        Source::Example => Ok((read(&day_dir.join("example.txt"), "")?, "example.txt".into())),
        Source::File(path) => Ok((read(path, "")?, path.display().to_string())),
        Source::Stdin => {
            let mut text = String::new();
            std::io::stdin().read_to_string(&mut text).map_err(|err| format!("can't read stdin: {err}"))?;
            Ok((text, "stdin".into()))
        }
    }
}

fn run_part<A: Display>(number: u8, bare: bool, solve: impl Fn(&str) -> A, input: &str) {
    let start = Instant::now();
    let answer = solve(input).to_string();
    let elapsed = start.elapsed();
    if bare {
        println!("{answer}");
    } else if answer.contains('\n') {
        println!("  Part {number}:  ({elapsed:.2?})\n{answer}");
    } else {
        println!("  Part {number}: {answer}  ({elapsed:.2?})");
    }
}

/// Loads the day's input, runs the requested parts and prints answers with timings.
///
/// Trailing whitespace is trimmed from the input before the parts see it.
pub fn run<A: Display, B: Display>(bin: &str, part1: impl Fn(&str) -> A, part2: impl Fn(&str) -> B) {
    let loaded = parse_args(std::env::args().skip(1)).and_then(|opts| Ok((load(&opts.source, bin)?, opts)));
    let ((text, label), opts) = match loaded {
        Ok(loaded) => loaded,
        Err(message) => {
            eprintln!("{message}");
            exit(2);
        }
    };
    let input = text.trim_ascii_end();
    if input.is_empty() {
        eprintln!("{label} is empty");
        exit(2);
    }

    if !opts.bare {
        println!("{bin} ({label})");
    }
    if opts.part != Some(2) {
        run_part(1, opts.bare, part1, input);
    }
    if opts.part != Some(1) {
        run_part(2, opts.bare, part2, input);
    }
}
