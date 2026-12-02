import { run } from "aoc";

const order = ['r', 'o', 'y', 'g', 'b', 'v']

const distanceTo = (order: string[], current: string, destination:string) =>
{
  const startIndex = order.findIndex(val => val == current);
  const endIndex = order.findIndex(val => val == destination);
  if (startIndex == endIndex)
  {
    return order.length;
  }
  if (startIndex < endIndex) {
    return endIndex - startIndex;
  }
  return order.length - startIndex + endIndex
}

export function part1(input: string): number {
  const chars = ['r',...input];
  let total = 0;
  for (let i = 0; i < chars.length - 1; i++){
    total += distanceTo(order, chars[i], chars[i + 1])
  }
  return total;
}

export function part2(input: string): number {
  const chars = [...input];

  let sorted = chars.sort((val1, val2) => {
    return distanceTo(order, 'r', val2) - distanceTo(order, 'r', val1)
  })

  const finalChars = ['r', ...sorted];

  let total = 0;
  for (let i = 0; i < finalChars.length - 1; i++){
    total += distanceTo(order, finalChars[i], finalChars[i + 1])
  }
  return total;
}

run(import.meta, part1, part2);
