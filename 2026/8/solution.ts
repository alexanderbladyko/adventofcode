
import { getData } from "../input.ts";

const [seedStr, startStr, passLen] = getData().split('\r\n')

const seed = seedStr.slice(6)
const passwordStart = parseInt(startStr.slice(16))
const passwordLength = parseInt(passLen.slice(17))


const solve = (seed: string, passwordStart: number, passwordLength: number) => {
  const lengths = [seed.length];

  const end = passwordStart - 1 + passwordLength;

  while (lengths[lengths.length - 1] < end) {
    const n = lengths.length;
    lengths.push(lengths[n - 1] + n);
  }

  function getChar(index: number): string {
    let n = lengths.length - 1;

    while (n > 0 && index >= seed.length) {
      const prevLength = lengths[n - 1];

      if (index >= prevLength) {
        const offset = index - prevLength;

        index = 2 * n - 2 - offset;
      }

      n--;
    }

    return seed[index];
  }

  let result = '';

  for (let i = 0; i < passwordLength; i++) {
    result += getChar(passwordStart - 1 + i);
  }
  return result 
}

console.log('Solution 1 - ', solve(seed, passwordStart, passwordLength))

console.log('Solution 2 - ', solve(seed, passwordStart + 100000000000000, passwordLength))