import { run, lines } from "aoc";

export function part1(input: string): string {

  const parsedLines = lines(input);

  const seed = parsedLines[0].split('Seed: ')[1]
  const start = Number(parsedLines[1].split('Password start: ')[1])
  const length = Number(parsedLines[2].split('Password length: ')[1])

  let passwordStr = `${seed}`
  let index = 0;


  while (passwordStr.length < start - 1 + length) {
    const chunk = passwordStr.substring(index, index + index + 1);
    passwordStr += chunk.split('').reverse().join('');
    index += 1;
  }

  return passwordStr.substring(start -1, start -1 + length);
}

export function part2(input: string): string {
  const parsedLines = lines(input);

  const seed = parsedLines[0].split('Seed: ')[1]
  const start = Number(parsedLines[1].split('Password start: ')[1])
  const length = Number(parsedLines[2].split('Password length: ')[1])

  const realStart = start + 100000000000000;
  let password = '';

  // We loop through each value one by one and find its original seed value
  for (let i = 0; i < length; i++) {
    // Our target starts at Password start + 100000000000000 + the index of the value
    let target = realStart + i;

    // keep iterating until our target is back in the original seed
    while (target > seed.length) {
      // Go back to the begining
      let len = seed.length;
      let step = 1;

      // Step forward until we hit our current target.
      // We do this to find the step that wrote it
      // as we are not acctually writing the string in this version since its super long
      while (len + step < target) {
        len += step;
        step += 1;
      }

      // Find the position the current target was copied from.
      // The copied value will come from a much earlier step, since the copy range is start: step, end: step+step)
      // This will then become our new target and we can start over
      const indexInStep = target - len - 1;
      const undoReverse = step - 1 - indexInStep;
      target = step + undoReverse;
    }

    // Wooohoo we found one
    password += seed[target - 1];
  }

  // I would love to rewrite this as not two nested whiles in a for loop but I need to get off the computer.

  return password;
}


run(import.meta, part1, part2);
