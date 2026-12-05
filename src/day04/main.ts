import { run, lines, sum } from "aoc";

const COLOURS = ["r", "o", "y", "g", "b", "v"];

const findShortestRepeatingStr = (str: string): string => {
  if (!str) return "";

  for (let len = 1; len <= str.length; len++) {
    const pattern = str.slice(0, len);
    const repeated = pattern.repeat(Math.ceil(str.length / len)).slice(0, str.length);

    if (repeated === str) {
      return pattern;
    }
  }

  return str;
};

const allFills = (str: string): string[] => {
  const i = str.indexOf("?");
  if (i === -1) return [str];

  return COLOURS.flatMap((colour) =>
    allFills(str.slice(0, i) + colour + str.slice(i + 1)),
  );
};

// brute forcing time
const parseBarcode = (barcode: string): number => {
  let best = barcode.length;

  for (const filled of allFills(barcode)) {
    const cost = findShortestRepeatingStr(filled).length;
    if (cost < best) best = cost;
  }

  return best;
};

// Time to start again with a better approach.
export const smallestStamp = (barcode: string): number => {
  for (let padCount = 1; padCount <= barcode.length; padCount++) {
    const pads: string[] = Array(padCount).fill("");
    let clash = false;

    for (let spot = 0; spot < barcode.length; spot++) {
      const wanted = barcode.charAt(spot);

      const pad = spot % padCount;

      if (wanted === "?") {
        continue;
      }

      if (pads[pad] === "") {
        pads[pad] = wanted;
      } else if (pads[pad] !== wanted) {
        clash = true;
        break;
      }
    }
    if (!clash) return padCount;
  }
  return barcode.length;
};

export function part1(input: string): number {
  return sum(lines(input).map(parseBarcode));
}

export function part2(input: string): number {

  return smallestStamp( lines(input).join(''));
}

run(import.meta, part1, part2);
