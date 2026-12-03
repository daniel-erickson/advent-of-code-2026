import { run } from "aoc";

const order = ['r', 'o', 'y', 'g', 'b', 'v']

const orderChars = 'roygbv';



const distanceTo = (current: string, destination:string) =>
{
  const startIndex = orderChars.indexOf(current);
  const endIndex = orderChars.indexOf(destination);

  if (startIndex < endIndex) {
    return endIndex - startIndex;
  }
  return order.length - startIndex + endIndex;
}

export function part1(input: string): number {
  const chars = ['r',...input];
  let total = 0;
  for (let i = 0; i < chars.length - 1; i++){
    total += distanceTo(chars[i], chars[i + 1])
  }
  return total;
}

export function part2(input: string): number {
  const chars = [...input];

  let sorted = chars.sort((val1, val2) => {
    return distanceTo('r', val2) - distanceTo('r', val1)
  })

  const finalChars = ['r', ...sorted];

  let total = 0;
  for (let i = 0; i < finalChars.length - 1; i++){
    total += distanceTo(finalChars[i], finalChars[i + 1])
  }
  return total;
}

run(import.meta, part1, part2);
