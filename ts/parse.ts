// Input parsing helpers.

/**
 * Every integer in the text, ignoring whatever is between them.
 *
 * `"p=3,-4 v=-1,2"` gives `[3, -4, -1, 2]`. A `-` directly after a digit is
 * treated as a separator, so `"3-7"` gives `[3, 7]`.
 */
export function ints(text: string): number[] {
  return (text.match(/(?<!\d)-?\d+/g) ?? []).map(Number);
}

/** Every run of digits in the text as a number; `-` is never a sign. */
export function uints(text: string): number[] {
  return (text.match(/\d+/g) ?? []).map(Number);
}

/** Like `ints`, for numbers too big for a `number` (beyond 2^53). */
export function bigints(text: string): bigint[] {
  return (text.match(/(?<!\d)-?\d+/g) ?? []).map(BigInt);
}

/** The lines of the text, without a trailing empty one. */
export function lines(text: string): string[] {
  const all = text.split(/\r?\n/);
  while (all.length > 0 && all[all.length - 1] === "") all.pop();
  return all;
}

/** The integers on each line: one inner array per line. */
export function rows(text: string): number[][] {
  return lines(text).map(ints);
}

/**
 * The integers of a column-aligned input, one inner array per column.
 *
 * Throws if the lines don't all hold the same number of integers.
 */
export function columns(text: string): number[][] {
  const all = rows(text);
  const width = all[0]?.length ?? 0;
  const result: number[][] = Array.from({ length: width }, () => []);
  all.forEach((row, number) => {
    if (row.length !== width) throw new Error(`line ${number + 1} has a different number of columns`);
    row.forEach((value, column) => result[column]!.push(value));
  });
  return result;
}

/**
 * Comma-separated values as trimmed strings. Newlines also separate, so this
 * reads both a one-line list and a multi-line CSV as one flat array.
 * For numbers: `csv(input).map(Number)`.
 */
export function csv(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((field) => field.trim())
    .filter((field) => field !== "");
}

/** Whitespace-separated values. */
export function fields(text: string): string[] {
  return text.split(/\s+/).filter((field) => field !== "");
}

/**
 * Splits every line on `separator` into trimmed fields: `table(input, ",")`
 * for CSV, `table(input, ": ")`, `table(input, " -> ")` and so on.
 */
export function table(text: string, separator: string): string[][] {
  return lines(text)
    .filter((line) => line.trim() !== "")
    .map((line) => line.split(separator).map((field) => field.trim()));
}

/** The sections of an input separated by blank lines. */
export function blocks(text: string): string[] {
  return text
    .replaceAll("\r", "")
    .split("\n\n")
    .map((block) => block.replace(/^\n+|\n+$/g, ""))
    .filter((block) => block !== "");
}

/** Every decimal digit in the text as a number, ignoring everything else. */
export function digits(text: string): number[] {
  return (text.match(/\d/g) ?? []).map(Number);
}
