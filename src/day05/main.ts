import { range, run,sum, unique} from "aoc";

const append = (cur: number, add: number) => Number(`${cur}${add}`);

const multiply = (cur: number, multiplier: number) => cur * multiplier;

const divide = (cur: number, divider: number) => Math.trunc(cur / divider)

const oct = (cur: number) => Number(cur.toString(8))

const replace = (cur: number, replacement: number, newValue: number) =>
  Number(String(cur).replaceAll(String(replacement), String(newValue)))

const bksp = (cur: number) => {
  return Math.trunc(cur / 10)
}

const MULTIPLY_BUTTON = /^\[\*(\d+)\]$/;
const APPEND_BUTTON = /^\[(\d+)\]$/;
const DIVIDE_BUTTON = /^\[\/(\d+)\]$/;
const REPLACE_BUTTON = /^\[(\d+)->(\d+)\]$/;
const OCT_BUTTON = /^\[oct\]$/;
const BKSP_BUTTON = /^\[bksp\]$/;
const SAFETY_LIMIT = 10000;
const NUM_PRESSES = 3;

const BUTTONS: [RegExp, (cur: number, m: RegExpMatchArray) => number][] = [
  [MULTIPLY_BUTTON, (cur, m) => multiply(cur, Number(m[1]))],
  [APPEND_BUTTON,   (cur, m) => append(cur, Number(m[1]))],
  [DIVIDE_BUTTON,   (cur, m) => divide(cur, Number(m[1]))],
  [REPLACE_BUTTON,  (cur, m) => replace(cur, Number(m[1]), Number(m[2]))],
  [OCT_BUTTON,      (cur) => oct(cur)],
  [BKSP_BUTTON,     (cur) => bksp(cur)],
];

const applyButton = (cur: number, button: string) => {
  const found = BUTTONS
    .map(([pattern, press]) => ({ m: button.match(pattern), press }))
    .find(({ m }) => m);
  const result = found?.m ? found.press(cur, found.m) : cur;
  return result < SAFETY_LIMIT ? result : cur;
};

const pressAll = (buttons: string[]) => (values: number[]) =>
  unique(values.flatMap((val) => buttons.map((btn) => applyButton(val, btn))));

export function part1(input: string): number {
  const buttons = input.split(' ')

  const values = range(NUM_PRESSES).reduce(pressAll(buttons), [0]);

  return sum(values);
}

export function part2(input: string): number {
  const buttons = input.split(' ')

  const keepPressing = (current: number[], seen: Set<number>): Set<number> => {
    if (current.length === 0) return seen;
    const fresh = pressAll(buttons)(current).filter((val) => !seen.has(val));
    return keepPressing(fresh, new Set([...seen, ...fresh]));
  }

  return sum([...keepPressing([0], new Set([0]))]);
}

run(import.meta, part1, part2);
