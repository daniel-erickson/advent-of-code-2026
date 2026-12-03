import { expect, test } from "bun:test";
import { example } from "aoc";
import { part1, part2 } from "./main.ts";

const EXAMPLE = example(import.meta);

test("part 1 example", () => {
  expect(part1("obbvb")).toBe(16);
  expect(part1("roygbv")).toBe(11);
  expect(part1("vbgyor")).toBe(30);
  expect(part1("vvvvvv")).toBe(35);
});

test("part 2 example", () => {
  expect(part2("rybryb")).toBe(32);
  expect(part2("vrvbvg")).toBe(33);
  expect(part2("groovyyoyo")).toBe(55);
  expect(part2("roygbvroygbvroygbv")).toBe(103);
});
