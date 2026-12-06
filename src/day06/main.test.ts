import { expect, test } from "bun:test";
import { example } from "aoc";
import { part1, part2 } from "./main.ts";

const EXAMPLE = example(import.meta);
const EXAMPLE_TARGETS = [[11, 20], [10, 22], [12, 20]];

test("part 1 example", () => {
  expect(part1(EXAMPLE)).toBe(6);
});

test("part 2 example", () => {
  expect(part2(EXAMPLE, EXAMPLE_TARGETS, 7)).toBe("12,22");
});
