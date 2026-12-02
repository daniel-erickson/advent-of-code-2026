// The command-line runner behind `run(import.meta, part1, part2)`.

import { readFileSync } from "node:fs";
import { basename, join } from "node:path";

export type Answer = number | bigint | string;
export type Solver = (input: string) => Answer;

const USAGE = `\
Usage: bun src/bin/dayNN/main.ts [OPTIONS] [FILE]

  FILE            Input file to use instead of the day's input.txt ('-' for stdin)
  -e, --example   Use the day's example.txt
  -p, --part N    Run only part N (1 or 2)
      --answer N  Print only the answer to part N, nothing else
  -h, --help      Show this help`;

interface Options {
  /** A path, or one of the day's own files. */
  source: { file: string } | "input" | "example" | "stdin";
  /** Run only this part. */
  part?: 1 | 2;
  /** Print the bare answer with no decoration. */
  bare: boolean;
}

class UsageError extends Error {}

function parseArgs(args: string[]): Options {
  const options: Options = { source: "input", bare: false };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (arg === "-h" || arg === "--help") {
      console.log(USAGE);
      process.exit(0);
    } else if (arg === "-e" || arg === "--example") {
      options.source = "example";
    } else if (arg === "-p" || arg === "--part" || arg === "--answer") {
      const value = args[++i];
      if (value === undefined) throw new UsageError(`${arg} needs a part number`);
      if (value !== "1" && value !== "2") throw new UsageError(`part must be 1 or 2, got '${value}'`);
      options.part = value === "1" ? 1 : 2;
      options.bare = arg === "--answer";
    } else if (arg === "-") {
      options.source = "stdin";
    } else if (arg.startsWith("-")) {
      throw new UsageError(`unknown option '${arg}'`);
    } else {
      options.source = { file: arg };
    }
  }
  return options;
}

function read(path: string, hint = ""): string {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    throw new UsageError(`can't read ${path}: ${(error as Error).message}${hint}`);
  }
}

/** Returns the input text and a short label for where it came from. */
function load(source: Options["source"], dayDir: string): [text: string, label: string] {
  if (source === "input") {
    const day = basename(dayDir).replace(/^day0*/, "");
    return [read(join(dayDir, "input.txt"), `\nFetch it with: just get ${day}`), "input.txt"];
  }
  if (source === "example") return [read(join(dayDir, "example.txt")), "example.txt"];
  if (source === "stdin") return [readFileSync(0, "utf8"), "stdin"];
  return [read(source.file), source.file];
}

function formatElapsed(ms: number): string {
  if (ms < 1) return `${(ms * 1000).toFixed(2)}µs`;
  if (ms < 1000) return `${ms.toFixed(2)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

function runPart(number: 1 | 2, bare: boolean, solve: Solver, input: string): void {
  const start = performance.now();
  const answer = String(solve(input));
  const elapsed = formatElapsed(performance.now() - start);
  if (bare) console.log(answer);
  else if (answer.includes("\n")) console.log(`  Part ${number}:  (${elapsed})\n${answer}`);
  else console.log(`  Part ${number}: ${answer}  (${elapsed})`);
}

/**
 * Loads the day's input, runs the requested parts and prints answers with
 * timings. Call it as the last line of a day: `run(import.meta, part1, part2);`
 *
 * It does nothing when the file is imported rather than run, so the tests can
 * import `part1` and `part2` from it. Trailing whitespace is trimmed from the
 * input before the parts see it.
 */
export function run(meta: ImportMeta, part1: Solver, part2: Solver): void {
  if (!meta.main) return;
  const dayDir = meta.dir;
  let options: Options;
  let text: string;
  let label: string;
  try {
    options = parseArgs(process.argv.slice(2));
    [text, label] = load(options.source, dayDir);
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    console.error(error.message);
    process.exit(2);
  }
  const input = text.trimEnd();
  if (input === "") {
    console.error(`${label} is empty`);
    process.exit(2);
  }

  if (!options.bare) console.log(`${basename(dayDir)} (${label})`);
  if (options.part !== 2) runPart(1, options.bare, part1, input);
  if (options.part !== 1) runPart(2, options.bare, part2, input);
}

/**
 * Reads a file from the day's folder with trailing whitespace trimmed, for
 * tests: `const EXAMPLE = example(import.meta);` reads `example.txt`.
 */
export function example(meta: ImportMeta, name = "example.txt"): string {
  return readFileSync(join(meta.dir, name), "utf8").trimEnd();
}
