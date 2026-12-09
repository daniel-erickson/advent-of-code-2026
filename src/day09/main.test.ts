import { expect, test } from "bun:test";
import { example } from "aoc";
import { part1, part2 } from "./main.ts";

const EXAMPLE = example(import.meta);

test("part 1 example", () => {
  expect(part1(EXAMPLE)).toBe(290521);
});

test("part 2 example", () => {
  expect(part2(EXAMPLE)).toBe(662985);
});
